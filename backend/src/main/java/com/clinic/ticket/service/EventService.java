package com.clinic.ticket.service;

import com.clinic.ticket.dto.EventDTO;
import com.clinic.ticket.model.Ticket;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.web.servlet.mvc.method.annotation.SseEmitter;

import java.io.IOException;
import java.util.List;
import java.util.concurrent.CopyOnWriteArrayList;

@Service
@Slf4j
public class EventService {
    private final List<SseEmitter> emitters = new CopyOnWriteArrayList<>();

    public SseEmitter createEmitter() {
        SseEmitter emitter = new SseEmitter(300000L); 
        emitters.add(emitter);
        
        // Enviar evento de conexión
        try {
            emitter.send(SseEmitter.event()
                    .name("CONNECTED")
                    .data("Conectado al sistema de eventos"));
        } catch (IOException e) {
            log.error("Error enviando evento de conexión", e);
        }

        emitter.onCompletion(() -> {
            emitters.remove(emitter);
            log.info("Emitter completado y removido");
        });
        
        emitter.onTimeout(() -> {
            emitter.complete();
            emitters.remove(emitter);
            log.info("Emitter timeout y removido");
        });
        
        emitter.onError((e) -> {
            emitters.remove(emitter);
            log.error("Error en emitter", e);
        });

        log.info("Nuevo emitter creado. Total emitters: {}", emitters.size());
        return emitter;
    }

    public void publishEvent(String eventType, Ticket ticket) {
        EventDTO event = new EventDTO(
                eventType,
                ticket != null ? ticket.getId() : null,
                getEventMessage(eventType, ticket),
                ticket != null ? ticket : null
        );
        broadcastEvent(event);
    }

    public void publishEvent(String eventType, String message) {
        EventDTO event = new EventDTO(
                eventType,
                null,
                message,
                null
        );
        broadcastEvent(event);
    }

    private void broadcastEvent(EventDTO event) {
        List<SseEmitter> deadEmitters = new CopyOnWriteArrayList<>();
        
        for (SseEmitter emitter : emitters) {
            try {
                emitter.send(SseEmitter.event()
                        .name(event.getType())
                        .data(event));
                log.debug("Evento enviado: {}", event.getType());
            } catch (IOException e) {
                deadEmitters.add(emitter);
                log.error("Error enviando evento a emitter", e);
            }
        }
        
        // Limpiar emitters muertos
        emitters.removeAll(deadEmitters);
    }

    private String getEventMessage(String eventType, Ticket ticket) {
        return switch (eventType) {
            case "TICKET_CREATED" -> "Nuevo turno creado: " + ticket.getId();
            case "TICKET_CALLED" -> "Turno llamado: " + ticket.getId() + " - Servicio: " + ticket.getServiceType();
            case "QUEUE_UPDATED" -> "Cola actualizada";
            default -> "Evento: " + eventType;
        };
    }

    public int getActiveEmittersCount() {
        return emitters.size();
    }
}