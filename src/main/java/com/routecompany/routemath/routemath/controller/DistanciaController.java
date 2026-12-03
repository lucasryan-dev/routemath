package com.routecompany.routemath.routemath.controller;

import com.routecompany.routemath.routemath.dto.AtualizarDistanciaRequest;
import com.routecompany.routemath.routemath.dto.DistanciaRequest;
import com.routecompany.routemath.routemath.dto.DistanciaResponse;
import com.routecompany.routemath.routemath.service.DistanciaService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/distancias")
public class DistanciaController {

    private final DistanciaService service;

    public DistanciaController(DistanciaService service) {
        this.service = service;
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public List<DistanciaResponse> cadastrar(@Valid @RequestBody DistanciaRequest request) {
        return service.cadastrar(request);
    }

    @GetMapping
    public List<DistanciaResponse> listar() {
        return service.listar();
    }

    /** EDITAR: PUT /api/distancias/{id} com { "distanciaKm": 5.5, "bidirecional": true } */
    @PutMapping("/{id}")
    public List<DistanciaResponse> atualizar(@PathVariable Long id,
                                             @Valid @RequestBody AtualizarDistanciaRequest request) {
        return service.atualizar(id, request);
    }

    /** EXCLUIR: DELETE /api/distancias/{id}?bidirecional=true (padrão true; responde 204) */
    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void remover(@PathVariable Long id,
                        @RequestParam(defaultValue = "true") boolean bidirecional) {
        service.remover(id, bidirecional);
    }
}
