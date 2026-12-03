package com.routecompany.routemath.routemath.service;

import com.routecompany.routemath.routemath.dto.AtualizarDistanciaRequest;
import com.routecompany.routemath.routemath.dto.DistanciaRequest;
import com.routecompany.routemath.routemath.dto.DistanciaResponse;
import com.routecompany.routemath.routemath.exception.RecursoNaoEncontradoException;
import com.routecompany.routemath.routemath.model.Distancia;
import com.routecompany.routemath.routemath.model.LocalEntrega;
import com.routecompany.routemath.routemath.repository.DistanciaRepository;
import com.routecompany.routemath.routemath.repository.LocalEntregaRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.ArrayList;
import java.util.List;
import java.util.Optional;

@Service
public class DistanciaService {

    private final DistanciaRepository distanciaRepository;
    private final LocalEntregaRepository localRepository;

    public DistanciaService(DistanciaRepository distanciaRepository, LocalEntregaRepository localRepository) {
        this.distanciaRepository = distanciaRepository;
        this.localRepository = localRepository;
    }

    /** Cadastra (ou atualiza) a distância origem -> destino e, por padrão, também destino -> origem. */
    @Transactional
    public List<DistanciaResponse> cadastrar(DistanciaRequest request) {
        if (request.origemId().equals(request.destinoId())) {
            throw new IllegalArgumentException("A origem e o destino devem ser locais diferentes.");
        }
        LocalEntrega origem = buscarLocal(request.origemId());
        LocalEntrega destino = buscarLocal(request.destinoId());

        List<DistanciaResponse> resultado = new ArrayList<>();
        resultado.add(paraResponse(salvarOuAtualizar(origem, destino, request.distanciaKm())));

        if (request.bidirecional() == null || request.bidirecional()) {
            resultado.add(paraResponse(salvarOuAtualizar(destino, origem, request.distanciaKm())));
        }
        return resultado;
    }

    public List<DistanciaResponse> listar() {
        return distanciaRepository.findAll().stream().map(this::paraResponse).toList();
    }

    /** EDITAR: troca os km de um trecho e, por padrão, do sentido contrário também. */
    @Transactional
    public List<DistanciaResponse> atualizar(Long id, AtualizarDistanciaRequest request) {
        Distancia distancia = buscarDistancia(id);
        distancia.setDistanciaKm(request.distanciaKm());

        List<DistanciaResponse> resultado = new ArrayList<>();
        resultado.add(paraResponse(distanciaRepository.save(distancia)));

        if (request.bidirecional() == null || request.bidirecional()) {
            sentidoContrario(distancia).ifPresent(volta -> {
                volta.setDistanciaKm(request.distanciaKm());
                resultado.add(paraResponse(distanciaRepository.save(volta)));
            });
        }
        return resultado;
    }

    /** EXCLUIR: apaga um trecho e, por padrão, o sentido contrário também. */
    @Transactional
    public void remover(Long id, boolean bidirecional) {
        Distancia distancia = buscarDistancia(id);
        if (bidirecional) {
            sentidoContrario(distancia).ifPresent(distanciaRepository::delete);
        }
        distanciaRepository.delete(distancia);
    }

    private Optional<Distancia> sentidoContrario(Distancia d) {
        return distanciaRepository.findByOrigem_IdAndDestino_Id(d.getDestino().getId(), d.getOrigem().getId());
    }

    private Distancia salvarOuAtualizar(LocalEntrega origem, LocalEntrega destino, Double km) {
        Distancia distancia = distanciaRepository
                .findByOrigem_IdAndDestino_Id(origem.getId(), destino.getId())
                .orElseGet(Distancia::new);
        distancia.setOrigem(origem);
        distancia.setDestino(destino);
        distancia.setDistanciaKm(km);
        return distanciaRepository.save(distancia);
    }

    private Distancia buscarDistancia(Long id) {
        return distanciaRepository.findById(id)
                .orElseThrow(() -> new RecursoNaoEncontradoException("Distância " + id + " não encontrada."));
    }

    private LocalEntrega buscarLocal(Long id) {
        return localRepository.findById(id)
                .orElseThrow(() -> new RecursoNaoEncontradoException("Local " + id + " não encontrado."));
    }

    private DistanciaResponse paraResponse(Distancia d) {
        return new DistanciaResponse(
                d.getId(),
                d.getOrigem().getId(), d.getOrigem().getNome(),
                d.getDestino().getId(), d.getDestino().getNome(),
                d.getDistanciaKm());
    }
}
