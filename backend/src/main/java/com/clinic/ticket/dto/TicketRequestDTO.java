package com.clinic.ticket.dto;

import jakarta.validation.constraints.NotBlank;
import lombok.Data;

@Data
public class TicketRequestDTO {
    @NotBlank(message = "El tipo de servicio es requerido")
    private String serviceType;
}