package com.clinic.ticket.controller;

import com.clinic.ticket.dto.TicketRequestDTO;
import com.clinic.ticket.dto.TicketResponseDTO;
import com.clinic.ticket.model.Ticket;
import com.clinic.ticket.model.TicketStatus;
import com.clinic.ticket.service.EventService;
import com.clinic.ticket.service.TicketService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/tickets")
@CrossOrigin(origins = "*")
@RequiredArgsConstructor
public class TicketController {
    private final TicketService ticketService;
    private final EventService eventService;

    @PostMapping
    public ResponseEntity<TicketResponseDTO> createTicket(@Valid @RequestBody TicketRequestDTO request) {
        Ticket ticket = ticketService.createTicket(request.getServiceType());
        eventService.publishEvent("TICKET_CREATED", ticket);
        eventService.publishEvent("QUEUE_UPDATED", "Nuevo turno en cola");
        return ResponseEntity.status(HttpStatus.CREATED).body(ticketService.toResponseDTO(ticket));
    }

    @GetMapping
    public ResponseEntity<List<TicketResponseDTO>> getAllTickets() {
        return ResponseEntity.ok(ticketService.getAllTicketsResponse());
    }

    @GetMapping("/{id}")
    public ResponseEntity<TicketResponseDTO> getTicket(@PathVariable String id) {
        return ticketService.getTicket(id)
                .map(ticketService::toResponseDTO)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @PostMapping("/next")
    public ResponseEntity<Map<String, Object>> callNextTicket() {
        if (!ticketService.hasCreatedTickets()) {
            return ResponseEntity.badRequest()
                    .body(Map.of("error", "No hay tickets en estado CREATED"));
        }

        return ticketService.callNextTicket()
                .map(ticket -> {
                    eventService.publishEvent("TICKET_CALLED", ticket);
                    return ResponseEntity.ok(Map.of(
                            "message", "Ticket llamado exitosamente",
                            "ticket", ticketService.toResponseDTO(ticket)
                    ));
                })
                .orElse(ResponseEntity.badRequest()
                        .body(Map.of("error", "No se pudo llamar el siguiente ticket")));
    }

    @GetMapping("/status/{status}")
    public ResponseEntity<List<TicketResponseDTO>> getTicketsByStatus(@PathVariable TicketStatus status) {
        return ResponseEntity.ok(
                ticketService.getTicketsByStatus(status).stream()
                        .map(ticketService::toResponseDTO)
                        .toList()
        );
    }

    @GetMapping("/queue/size")
    public ResponseEntity<Map<String, Integer>> getQueueSize() {
        return ResponseEntity.ok(Map.of("size", ticketService.getQueueSize()));
    }
}