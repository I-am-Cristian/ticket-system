package com.clinic.client;

import com.fasterxml.jackson.databind.ObjectMapper;

import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.time.Duration;
import java.time.Instant;
import java.util.*;
import java.util.concurrent.*;
import java.util.concurrent.atomic.AtomicInteger;

public class ConcurrentTicketClient {
    private static final String BASE_URL = "http://localhost:8080/api";
    private static final int THREAD_POOL_SIZE = 20;
    private static final int MAX_TICKETS = 50;
    
    private final HttpClient httpClient;
    private final ObjectMapper objectMapper;
    private final ExecutorService executorService;
    private final List<TicketResult> results;
    private final AtomicInteger successCount;
    private final AtomicInteger errorCount;
    private Instant startTime;
    private Instant endTime;

    public ConcurrentTicketClient() {
        this.httpClient = HttpClient.newBuilder()
                .connectTimeout(Duration.ofSeconds(10))
                .build();
        this.objectMapper = new ObjectMapper();
        this.executorService = Executors.newFixedThreadPool(THREAD_POOL_SIZE);
        this.results = Collections.synchronizedList(new ArrayList<>());
        this.successCount = new AtomicInteger(0);
        this.errorCount = new AtomicInteger(0);
    }

    public void createTicketsConcurrently(int numberOfTickets) {
        startTime = Instant.now();
        List<CompletableFuture<Void>> futures = new ArrayList<>();

        for (int i = 0; i < numberOfTickets; i++) {
            final int ticketNumber = i + 1;
            CompletableFuture<Void> future = CompletableFuture.runAsync(() -> {
                try {
                    createSingleTicket(ticketNumber);
                } catch (Exception e) {
                    System.err.println("Error en ticket #" + ticketNumber + ": " + e.getMessage());
                    errorCount.incrementAndGet();
                }
            }, executorService);
            futures.add(future);
        }

        endTime = Instant.now();
        executorService.shutdown();
        
        try {
            if (!executorService.awaitTermination(5, TimeUnit.SECONDS)) {
                executorService.shutdownNow();
            }
        } catch (InterruptedException e) {
            executorService.shutdownNow();
            Thread.currentThread().interrupt();
        }

        printReport();
    }

    private void createSingleTicket(int ticketNumber) {
        try {
            Instant start = Instant.now();
            
            String serviceType = "General";
            String jsonBody = objectMapper.writeValueAsString(Map.of("serviceType", serviceType));
            
            HttpRequest request = HttpRequest.newBuilder()
                    .uri(URI.create(BASE_URL + "/tickets"))
                    .header("Content-Type", "application/json")
                    .timeout(Duration.ofSeconds(10))
                    .POST(HttpRequest.BodyPublishers.ofString(jsonBody))
                    .build();

            HttpResponse<String> response = httpClient.send(request, 
                    HttpResponse.BodyHandlers.ofString());

            Instant end = Instant.now();
            long duration = Duration.between(start, end).toMillis();

            if (response.statusCode() == 201) {
                Map<String, Object> ticketData = objectMapper.readValue(response.body(), Map.class);
                String ticketId = (String) ticketData.get("id");
                successCount.incrementAndGet();
                results.add(new TicketResult(ticketNumber, ticketId, true, duration, null));
                System.out.println("Ticket #" + ticketNumber + " creado: " + ticketId + 
                        " (${duration}ms)");
            } else {
                errorCount.incrementAndGet();
                results.add(new TicketResult(ticketNumber, null, false, duration, 
                        "HTTP " + response.statusCode()));
                System.out.println("Ticket #" + ticketNumber + " falló: HTTP " + response.statusCode());
            }

        } catch (Exception e) {
            errorCount.incrementAndGet();
            results.add(new TicketResult(ticketNumber, null, false, 0, e.getMessage()));
            System.err.println("Ticket #" + ticketNumber + " error: " + e.getMessage());
        }
    }

    public void printReport() {
        System.out.println(" REPORTE DE CREACIÓN CONCURRENTE");

        
        System.out.println("Resumen:");
        System.out.println("   • Total tickets solicitados: " + (successCount.get() + errorCount.get()));
        System.out.println("   • Exitosos: " + successCount.get());
        System.out.println("   • Fallidos: " + errorCount.get());
        
        System.out.println("\nTiempo:");
        long totalDuration = Duration.between(startTime, endTime).toMillis();
        System.out.println("   • Duración total: " + totalDuration + " ms");
        
        
        System.out.println("\nErrores encontrados:");
        results.stream()
                .filter(r -> !r.isSuccess())
                .limit(5)
                .forEach(r -> System.out.printf("   • #%d: %s%n", 
                        r.getTicketNumber(), r.getErrorMessage()));
        
        if (results.stream().filter(r -> !r.isSuccess()).count() > 5) {
            System.out.println("   ... y " + 
                    (results.stream().filter(r -> !r.isSuccess()).count() - 5) + " más");
        }
    }


}