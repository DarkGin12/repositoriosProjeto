import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';

import {
  Container,
  Owner,
  Loading,
  BackButton,
  IssuesList,
  PageActions,
  FilterList
} from './styles';

import { FaArrowLeft } from 'react-icons/fa';
import api from '../../services/api';

export default function Repositorio() {
  const { repositorio: repoParam } = useParams();

  const [repositorio, setRepositorio] = useState(null);
  const [issues, setIssues] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);

  const [filters, setFilters] = useState([
    { state: 'all', label: 'Todas', active: true },
    { state: 'open', label: 'Abertas', active: false },
    { state: 'closed', label: 'Fechadas', active: false },
  ]);

  const [filterIndex, setFilterIndex] = useState(0);

  /* ======================
     loadRepositorio (INALTERADO)
  ====================== */
  useEffect(() => {
    async function loadRepositorio() {
      const nomeRepo = decodeURIComponent(repoParam);

      const [repositorioData, issuesData] = await Promise.all([
        api.get(`/repos/${nomeRepo}`),
        api.get(`/repos/${nomeRepo}/issues`, {
          params: {
            state: filters.find(f => f.active).state,
            per_page: 5,
            page,
          },
        }),
      ]);

      setRepositorio(repositorioData.data);
      setIssues(issuesData.data);
      setLoading(false);
    }

    loadRepositorio();
  }, [repoParam, page, filters]);

  /* ======================
     loadIssue (EXATAMENTE como pedido)
  ====================== */
  useEffect(() => {
    async function loadIssue() {
      const nomeRepo = decodeURIComponent(repoParam);

      const response = await api.get(`/repos/${nomeRepo}/issues`, {
        params: {
          state: filters[filterIndex].state,
          page,
          per_page: 5,
        },
      });

      setIssues(response.data);
    }

    loadIssue();
  }, [filterIndex, filters, repoParam, page]);

  /* ======================
     Paginação
  ====================== */
  function handlePage(action) {
    setPage(prev =>
      action === 'back' ? Math.max(prev - 1, 1) : prev + 1
    );
  }

  function handleFilter(index) {
    setFilterIndex(index);
    setPage(1);

    setFilters(filters.map((filter, i) => ({
      ...filter,
      active: i === index,
    })));
  }

  if (loading || !repositorio) {
    return (
      <Loading>
        <h1>Carregando...</h1>
      </Loading>
    );
  }

  return (
    <Container>

      <BackButton to="/">
        <FaArrowLeft color="#000" size={30} />
      </BackButton>

      <Owner>
        <img
          src={repositorio.owner.avatar_url}
          alt={repositorio.owner.login}
        />
        <h1>{repositorio.name}</h1>
        <p>{repositorio.description}</p>
      </Owner>

      <FilterList active={filterIndex}>
        {filters.map((filter, index) => (
          <button
            type="button"
            key={filter.label}
            onClick={() => handleFilter(index)}
          >
            {filter.label}
          </button>
        ))}
      </FilterList>

      <IssuesList>
        {issues.map(issue => (
          <li key={String(issue.id)}>
            <img
              src={issue.user.avatar_url}
              alt={issue.user.login}
            />

            <div>
              <strong>
                <a
                  href={issue.html_url}
                  target="_blank"
                  rel="noreferrer"
                >
                  {issue.title}
                </a>

                {issue.labels.map(label => (
                  <span key={String(label.id)}>
                    {label.name}
                  </span>
                ))}
              </strong>

              <p>{issue.user.login}</p>
            </div>
          </li>
        ))}
      </IssuesList>

      <PageActions>
        <button
          type="button"
          disabled={page < 2}
          onClick={() => handlePage('back')}
        >
          Voltar
        </button>

        <button
          type="button"
          onClick={() => handlePage('next')}
        >
          Próxima
        </button>
      </PageActions>

    </Container>
  );
}
