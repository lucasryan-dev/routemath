package com.routecompany.routemath.routemath.dto;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;

/**
 * Nova distância de um trecho.
 * "bidirecional" (padrão: true) atualiza também o sentido contrário, se ele existir.
 */
public record AtualizarDistanciaRequest(
        @NotNull(message = "A distância em km é obrigatória.")
        @Positive(message = "A distância deve ser maior que zero.")
        Double distanciaKm,

        Boolean bidirecional) {
}
