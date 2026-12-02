package com.routecompany.routemath.routemath.service;

import com.routecompany.routemath.routemath.dto.LocalRequest;
import com.routecompany.routemath.routemath.dto.LocalResponse;
import com.routecompany.routemath.routemath.exception.RecursoNaoEncontradoException;
import com.routecompany.routemath.routemath.model.LocalEntrega;
import com.routecompany.routemath.routemath.repository.DistanciaRepository;
import com.routecompany.routemath.routemath.repository.LocalEntregaRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class LocalEntregaService {

    private final LocalEntregaRepository repository;
    private final DistanciaRepository distanciaRepository;

    public LocalEntregaService(LocalEntregaRepository repository, DistanciaRepository distanciaRepository) {
        this.repository = repository;
        this.distanciaRepository = distanciaRepository;
    }

    public LocalResponse criar(LocalRequest request) {
        LocalEntrega local = new LocalEntrega();
        preencher(local, request);
        return paraResponse(repository.save(local));
    }

    public List<LocalResponse> listar() {
        return repository.findAll().stream().map(this::paraResponse).toList();
    }

    public LocalResponse buscar(Long id) {
        return paraResponse(buscarEntidade(id));
    }

    /** EDITAR: troca nome, tipo e coordenadas de um local que já existe. */
    public LocalResponse atualizar(Long id, LocalRequest request) {
        LocalEntrega local = buscarEntidade(id);
        preencher(local, request);
        return paraResponse(repository.save(local));
    }

    /** EXCLUIR: apaga as distâncias ligadas ao local e depois o próprio local. */
    @Transactional
    public void remover(Long id) {
        if (!repository.existsById(id)) {
            throw new RecursoNaoEncontradoException("Local " + id + " não encontrado.");
        }
        // as distâncias apontam para o local (chave estrangeira): saem primeiro
        distanciaRepository.deleteByOrigem_IdOrDestino_Id(id, id);
        repository.deleteById(id);
    }

    private LocalEntrega buscarEntidade(Long id) {
        return repository.findById(id)
                .orElseThrow(() -> new RecursoNaoEncontradoException("Local " + id + " não encontrado."));
    }

    private void preencher(LocalEntrega local, LocalRequest request) {
        local.setNome(request.nome().trim());
        local.setTipo(request.tipo());
        local.setLatitude(request.latitude());
        local.setLongitude(request.longitude());
    }

    private LocalResponse paraResponse(LocalEntrega l) {
        return new LocalResponse(l.getId(), l.getNome(), l.getTipo(), l.getLatitude(), l.getLongitude());
    }
}
