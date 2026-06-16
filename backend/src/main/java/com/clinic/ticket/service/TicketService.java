package com.clinic.ticket.service;

import com.clinic.ticket.model.Ticket;
import com.clinic.ticket.model.TicketStatus;
import com.clinic.ticket.dto.TicketResponseDTO;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.*;
import java.util.concurrent.ConcurrentLinkedQueue;
import java.util.concurrent.atomic.AtomicInteger;
import java.util.stream.Collectors;

@Service
@Slf4j
public class TicketService {
    private final ConcurrentLinkedQueue<Ticket> ticketQueue = new ConcurrentLinkedQueue<>();
    private final Map<String, Ticket> ticketMap = new HashMap<>();
    private final AtomicInteger positionCounter = new AtomicInteger(0);

    public Ticket createTicket(String serviceType) {
        Ticket ticket = new Ticket(serviceType);
        ticket.setQueuePosition(positionCounter.incrementAndGet());
        ticketQueue.add(ticket);
        ticketMap.put(ticket.getId(), ticket);
        log.info("Ticket creado: {} para servicio: {}", ticket.getId(), serviceType);
        return ticket;
    }

    public Optional<Ticket> getTicket(String id) {
        return Optional.ofNullable(ticketMap.get(id));
    }

    public List<Ticket> getAllTickets() {
        return new ArrayList<>(ticketMap.values());
    }

    public List<Ticket> getTicketsByStatus(TicketStatus status) {
        return ticketMap.values().stream()
                .filter(t -> t.getStatus() == status)
                .collect(Collectors.toList());
    }

    public Optional<Ticket> callNextTicket() {
        // Buscar el ticket más antiguo en estado CREATED
        Ticket nextTicket = null;
        for (Ticket ticket : ticketQueue) {
            if (ticket.getStatus() == TicketStatus.CREATED) {
                nextTicket = ticket;
                break;
            }
        }

        if (nextTicket != null) {
            nextTicket.setStatus(TicketStatus.CALLED);
            log.info("Ticket llamado: {} para servicio: {}", nextTicket.getId(), nextTicket.getServiceType());
            return Optional.of(nextTicket);
        }
        
        log.warn("No hay tickets disponibles para llamar");
        return Optional.empty();
    }

    public TicketResponseDTO toResponseDTO(Ticket ticket) {
        return new TicketResponseDTO(
                ticket.getId(),
                ticket.getServiceType(),
                ticket.getStatus(),
                ticket.getCreatedAt(),
                ticket.getUpdatedAt(),
                ticket.getQueuePosition()
        );
    }

    public List<TicketResponseDTO> getAllTicketsResponse() {
        return getAllTickets().stream()
                .map(this::toResponseDTO)
                .collect(Collectors.toList());
    }

    public int getQueueSize() {
        return ticketQueue.size();
    }

    public boolean hasCreatedTickets() {
        return ticketMap.values().stream()
                .anyMatch(t -> t.getStatus() == TicketStatus.CREATED);
    }
}