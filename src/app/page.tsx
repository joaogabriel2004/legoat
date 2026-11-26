"use client";

import React, { useEffect, useState } from 'react';
import { Atleta, TemporadaHistorico, EventoAleatorio, TotaisCarreira, FocoTreino, ObjetivoTemporada, ContratoCarreira, ResultadoDraft, RotaCarreira } from '@/src/types/basquete';
import { BANCO_DE_CLUBES } from '@/src/data/clubes';
import { simularTemporadaAtual, gerarOfertasTransferencia, calcularValorMercado, obterClubeInicial, gerarResultadoDraft } from '@/src/utils/simulador';
import FormularioIdentidade from '@/src/components/CriacaoAtleta/FormularioIdentidade';
import SeletorNacionalidade from '@/src/components/CriacaoAtleta/SeletorNacionalidade';
import SeletorPosicao from '@/src/components/CriacaoAtleta/SeletorPosicao';
import TelaResumo from '@/src/components/ResumoCarreira/TelaResumo';

export default function Home() {
  const [saveReady, setSaveReady] = useState(false);
  const [notificacao, setNotificacao] = useState<string | null>(null);
  const [fasePrincipal, setFasePrincipal] = useState<'criacao' | 'carreira'>('criacao');
  const [faseSub, setFaseSub] = useState<'carreira' | 'evento' | 'transferencia' | 'aposentado' | 'draft'>('carreira');

  const [atleta, setAtleta] = useState<Atleta>({
    nome: '', numero: '8', nacionalidade: 'Brasil', maoDominante: 'Destro', posicao: 'Armador (PG)', arquetipo: 'Pass-First Maestro 🧠', mentalidade: 'Fominha de Treino (Gym Rat)', focoTreinoAtual: 'equilibrado'
  });

  const [idadeAtual, setIdadeAtual] = useState(16);
  const [clubeAtual, setClubeAtual] = useState('');
  const [ovrAtual, setOvrAtual] = useState(60);
  const [quimica, setQuimica] = useState(45);
  const [confianca, setConfianca] = useState(60);
  const [historico, setHistorico] = useState<TemporadaHistorico[]>([]);
  
  const [totais, setTotais] = useState<TotaisCarreira>({
    titulos: 0, mvps: 0, dpoy: 0, jogosTotais: 0, pontosTotais: 0, assistenciasTotais: 0
  });

  const [eventoAtivo, setEventoAtivo] = useState<EventoAleatorio | null>(null);
  const [ofertasTransferencia, setOfertasTransferencia] = useState<string[]>([]);
  const [objetivoTemporada, setObjetivoTemporada] = useState<ObjetivoTemporada>('desenvolvimento');
  const [contrato, setContrato] = useState<ContratoCarreira | null>(null);
  const [resultadoDraft, setResultadoDraft] = useState<ResultadoDraft | null>(null);
  const [rotaCarreira, setRotaCarreira] = useState<RotaCarreira>('profissional');
  const [temporadasUniversidade, setTemporadasUniversidade] = useState(0);

  useEffect(() => {
    const timeout = window.setTimeout(() => {
      try {
        const salvo = localStorage.getItem('legoat-save');
        if (salvo) {
          const save = JSON.parse(salvo);
          setFasePrincipal(save.fasePrincipal ?? 'criacao');
          setFaseSub(save.faseSub ?? 'carreira');
          setAtleta(save.atleta);
          setIdadeAtual(save.idadeAtual ?? 16);
          setClubeAtual(save.clubeAtual ?? '');
          setOvrAtual(save.ovrAtual ?? 60);
          setQuimica(save.quimica ?? 45);
          setConfianca(save.confianca ?? 60);
          setHistorico(save.historico ?? []);
          setTotais(save.totais ?? { titulos: 0, mvps: 0, dpoy: 0, jogosTotais: 0, pontosTotais: 0, assistenciasTotais: 0 });
          setObjetivoTemporada(save.objetivoTemporada ?? 'desenvolvimento');
          setContrato(save.contrato ?? null);
          setResultadoDraft(save.resultadoDraft
            ? { ...save.resultadoDraft, id: save.resultadoDraft.id ?? Date.now() }
            : null);
          const ligaSalva = BANCO_DE_CLUBES.find(clube => clube.nome === save.clubeAtual)?.liga;
          setRotaCarreira(save.rotaCarreira ?? (ligaSalva === 'NCAA' ? 'universidade' : ligaSalva === 'NBA' ? 'nba' : 'profissional'));
          setTemporadasUniversidade(save.temporadasUniversidade ?? 0);
        }
      } catch {
        localStorage.removeItem('legoat-save');
      } finally {
        setSaveReady(true);
      }
    }, 0);
    return () => window.clearTimeout(timeout);
  }, []);

  useEffect(() => {
    if (!saveReady) return;
    localStorage.setItem('legoat-save', JSON.stringify({
      fasePrincipal, faseSub, atleta, idadeAtual, clubeAtual, ovrAtual, quimica, confianca,
      historico, totais, objetivoTemporada, contrato, resultadoDraft, rotaCarreira, temporadasUniversidade
    }));
  }, [saveReady, fasePrincipal, faseSub, atleta, idadeAtual, clubeAtual, ovrAtual, quimica, confianca, historico, totais, objetivoTemporada, contrato, resultadoDraft, rotaCarreira, temporadasUniversidade]);

  useEffect(() => {
    if (!notificacao) return;
    const timeout = window.setTimeout(() => setNotificacao(null), 3200);
    return () => window.clearTimeout(timeout);
  }, [notificacao]);

  const handleAtualizarAtleta = (dados: Partial<Atleta>) => {
    setAtleta(prev => ({ ...prev, ...dados }));
  };

  const handleMudarFocoTreino = (novoFoco: FocoTreino) => {
    setAtleta(prev => ({ ...prev, focoTreinoAtual: novoFoco }));
  };

  const iniciarCarreira = (e: React.FormEvent) => {
    e.preventDefault();
    if (!atleta.nome.trim()) return;

    setIdadeAtual(16);
    const clubeInicial = obterClubeInicial();
    setClubeAtual(clubeInicial);
    setRotaCarreira('profissional');
    setTemporadasUniversidade(0);
    setResultadoDraft(null);
    setOvrAtual(60);
    setQuimica(45);
    setConfianca(60);
    setHistorico([]);
    setTotais({ titulos: 0, mvps: 0, dpoy: 0, jogosTotais: 0, pontosTotais: 0, assistenciasTotais: 0 });
    setObjetivoTemporada('desenvolvimento');
    setContrato({ clube: clubeInicial, temporadasRestantes: 3, salarioMilhoes: 0.5, tipo: 'profissional' });
    setFasePrincipal('carreira');
    setFaseSub('carreira');
  };

  const avancarTemporada = () => {
    const ovrTemporadaAnterior = historico[0]?.ovr;
    
    const { novaTemporada, novoOvr, novaQuimica, novaConfianca, eventoSorteado, aposentado } = simularTemporadaAtual(
      atleta, idadeAtual, clubeAtual, ovrAtual, quimica, confianca, atleta.focoTreinoAtual, ovrTemporadaAnterior, objetivoTemporada
    );

    if (aposentado) {
      setFaseSub('aposentado');
      setNotificacao("A carreira chegou ao fim! O atleta pendurou as sapatilhas.");
      return;
    }

    setHistorico(prev => [novaTemporada, ...prev]);
    setOvrAtual(novoOvr);
    setQuimica(novaQuimica);
    setConfianca(novaConfianca);

    setTotais(prev => ({
      titulos: prev.titulos + novaTemporada.titulos,
      mvps: prev.mvps + (novaTemporada.status?.includes('MVP') ? 1 : 0),
      dpoy: prev.dpoy + (novaTemporada.premiacoesIndividuais.includes('Defensor do Ano (DPOY) 🛡️') ? 1 : 0),
      jogosTotais: prev.jogosTotais + novaTemporada.jogos,
      pontosTotais: prev.pontosTotais + novaTemporada.pontosTotais,
      assistenciasTotais: prev.assistenciasTotais + novaTemporada.assistenciasTotais
    }));

    if (eventoSorteado) {
      setEventoAtivo({
        titulo: eventoSorteado.titulo,
        descricao: eventoSorteado.descricao,
        opcao1Texto: eventoSorteado.opcao1Texto,
        opcao2Texto: eventoSorteado.opcao2Texto,
        acaoOpcao1: () => {
          const resultado = eventoSorteado.efeitoOpcao1(novoOvr, novaQuimica, novaConfianca);
          setOvrAtual(resultado.novoOvr);
          setQuimica(resultado.novaQuimica);
          setConfianca(resultado.novaConfianca);
          
          if (resultado.statusEspecial) {
            setHistorico(prev => [{ ...prev[0], status: resultado.statusEspecial }, ...prev.slice(1)]);
          }
          setNotificacao(resultado.mensagem);
          fecharEventoEAbrirTransferencias(resultado.novoOvr);
        },
        acaoOpcao2: () => {
          const resultado = eventoSorteado.efeitoOpcao2(novoOvr, novaQuimica, novaConfianca);
          setOvrAtual(resultado.novoOvr);
          setQuimica(resultado.novaQuimica);
          setConfianca(resultado.novaConfianca);
          setNotificacao(resultado.mensagem);
          fecharEventoEAbrirTransferencias(resultado.novoOvr);
        }
      });
      setFaseSub('evento');
    } else {
      abrirJanelaTransferencias(novoOvr);
    }
  };

  const fecharEventoEAbrirTransferencias = (novoOvrFinal: number) => {
    setEventoAtivo(null);
    abrirJanelaTransferencias(novoOvrFinal);
  };

  const abrirJanelaTransferencias = (novoOvrFinal: number = ovrAtual) => {
    setIdadeAtual(prev => prev + 1);
    if (BANCO_DE_CLUBES.find(clube => clube.nome === clubeAtual)?.liga === 'NCAA') {
      setTemporadasUniversidade(prev => prev + 1);
    }
    setContrato(prev => prev ? { ...prev, temporadasRestantes: Math.max(0, prev.temporadasRestantes - 1) } : prev);
    const ofertas = gerarOfertasTransferencia(novoOvrFinal, clubeAtual);
    setOfertasTransferencia(ofertas);
    setFaseSub('transferencia');
  };

  const selecionarNovoClube = (novoClube: string) => {
    const infoNovoClube = BANCO_DE_CLUBES.find(clube => clube.nome === novoClube);
    if (novoClube !== clubeAtual) {
      setQuimica(40);
      setConfianca(ovrAtual >= 80 ? 75 : 60);
    }
    setClubeAtual(novoClube);
    const isUniversidade = infoNovoClube?.liga === 'NCAA';
    const isNba = infoNovoClube?.liga === 'NBA';
    const manterContratoNovato = contrato?.tipo === 'novato' && contrato.temporadasRestantes > 0 && isNba;
    setRotaCarreira(isUniversidade ? 'universidade' : isNba ? 'nba' : 'profissional');
    if (manterContratoNovato && contrato) {
      setContrato({ ...contrato, clube: novoClube });
    } else {
      if (contrato?.tipo === 'novato') {
        setAtleta(prev => ({ ...prev, escolhaDraft: undefined }));
      }
      setContrato(isUniversidade
        ? { clube: novoClube, temporadasRestantes: 1, salarioMilhoes: 0, tipo: 'universitario' }
        : { clube: novoClube, temporadasRestantes: 3, salarioMilhoes: Number((Math.max(0.5, ovrAtual - 58) / 10).toFixed(1)), tipo: 'profissional' });
    }
    setFaseSub('carreira');
  };

  const escolherUniversidade = (programa: string) => {
    setClubeAtual(programa);
    setRotaCarreira('universidade');
    setContrato({ clube: programa, temporadasRestantes: 1, salarioMilhoes: 0, tipo: 'universitario' });
    setConfianca(Math.max(55, confianca));
    setNotificacao(`${programa}: bolsa esportiva confirmada. Boa temporada universitária!`);
    setFaseSub('carreira');
  };

  const resetForm = () => {
    localStorage.removeItem('legoat-save');
    setFasePrincipal('criacao');
    setFaseSub('carreira');
    setAtleta({ nome: '', numero: '8', nacionalidade: 'Brasil', maoDominante: 'Destro', posicao: 'Armador (PG)', arquetipo: 'Pass-First Maestro 🧠', mentalidade: 'Fominha de Treino (Gym Rat)', focoTreinoAtual: 'equilibrado' });
    setIdadeAtual(16);
    setClubeAtual('');
    setOvrAtual(60);
    setQuimica(45);
    setConfianca(60);
    setHistorico([]);
    setTotais({ titulos: 0, mvps: 0, dpoy: 0, jogosTotais: 0, pontosTotais: 0, assistenciasTotais: 0 });
    setEventoAtivo(null);
    setOfertasTransferencia([]);
    setObjetivoTemporada('desenvolvimento');
    setContrato(null);
    setResultadoDraft(null);
    setRotaCarreira('profissional');
    setTemporadasUniversidade(0);
  };

  const valorMercado = calcularValorMercado(ovrAtual, idadeAtual);
  const inscreverNoDraft = () => {
    const ligaAtual = BANCO_DE_CLUBES.find(clube => clube.nome === clubeAtual)?.liga;
    const idadeMinima = atleta.nacionalidade === 'Estados Unidos' || rotaCarreira === 'universidade' ? 19 : 18;
    if (ligaAtual === 'NBA' || idadeAtual < idadeMinima || ovrAtual < 65 || (rotaCarreira === 'universidade' && temporadasUniversidade < 1)) {
      setNotificacao('Você ainda não cumpre os requisitos para se declarar ao Draft nesta janela.');
      return;
    }
    setResultadoDraft(gerarResultadoDraft(atleta, ovrAtual, clubeAtual, historico));
    setFaseSub('draft');
  };

  const confirmarDraft = () => {
    if (!resultadoDraft) return;
    setClubeAtual(resultadoDraft.clube);
    if (resultadoDraft.selecionado) {
      const pick = resultadoDraft.pick;
      const contratoNovato = resultadoDraft.rodada === 1
        ? { clube: resultadoDraft.clube, temporadasRestantes: 4, salarioMilhoes: Number((5.2 - pick * 0.1).toFixed(2)), tipo: 'novato' as const, opcoesEquipe: 2 }
        : { clube: resultadoDraft.clube, temporadasRestantes: 2, salarioMilhoes: 1.1, tipo: 'novato' as const };
      setContrato(contratoNovato);
      setAtleta(prev => ({ ...prev, escolhaDraft: pick }));
      setRotaCarreira('nba');
      setTemporadasUniversidade(0);
    } else if (rotaCarreira === 'universidade') {
      setContrato({ clube: resultadoDraft.clube, temporadasRestantes: 1, salarioMilhoes: 0, tipo: 'universitario' });
    } else {
      setContrato({ clube: resultadoDraft.clube, temporadasRestantes: 1, salarioMilhoes: Number((Math.max(0.5, ovrAtual - 58) / 10).toFixed(1)), tipo: 'profissional' });
    }
    setQuimica(resultadoDraft.selecionado ? 35 : 55);
    setConfianca(resultadoDraft.selecionado ? (resultadoDraft.pick <= 14 ? 68 : 55) : confianca);
    setFaseSub('carreira');
  };

  return (
    <main className="app-shell">
      {notificacao && (
        <div role="status" style={{ position: 'fixed', top: '1rem', left: '50%', transform: 'translateX(-50%)', zIndex: 2000, background: '#ff8800', color: '#070908', borderRadius: '10px', padding: '0.85rem 1.1rem', fontWeight: 800, boxShadow: '0 12px 30px rgba(0,0,0,.35)', maxWidth: 'min(90vw, 520px)', textAlign: 'center' }}>
          {notificacao}
        </div>
      )}
      {fasePrincipal === 'criacao' ? (
        <form onSubmit={iniciarCarreira} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem', flex: 1, maxWidth: '1200px', margin: '0 auto', width: '100%', minHeight: 0 }}>
          
          {/* GRID TRIPLO DE CRIAÇÃO */}
          <div className="creation-grid">
            <FormularioIdentidade atleta={atleta} onChange={handleAtualizarAtleta} />
            <SeletorNacionalidade atleta={atleta} onChange={handleAtualizarAtleta} />
            <SeletorPosicao atleta={atleta} onChange={handleAtualizarAtleta} />
          </div>

          {/* BOTÃO PRINCIPAL DE INICIAR */}
          <button 
            type="submit" 
            style={{ 
              width: '100%', 
              background: 'linear-gradient(to right, #ff8800, #f97316)', 
              color: '#070908', 
              fontWeight: '900', 
              padding: '1.1rem', 
              borderRadius: '10px', 
              border: 'none', 
              cursor: 'pointer', 
              fontSize: '1rem', 
              textTransform: 'uppercase',
              letterSpacing: '0.08em',
              boxShadow: '0 8px 20px -5px rgba(255, 136, 0, 0.4)',
              flexShrink: 0
            }}
          >
            🚀 INICIAR CARREIRA PROFISSIONAL
          </button>
        </form>
      ) : (
        <TelaResumo 
          atleta={atleta} 
          idadeAtual={idadeAtual}
          clubeAtual={clubeAtual}
          ovrAtual={ovrAtual}
          quimica={quimica}
          confianca={confianca}
          valorMercado={valorMercado}
          historico={historico} 
          totais={totais} 
          faseSub={faseSub}
          eventoAtivo={eventoAtivo}
          ofertasTransferencia={ofertasTransferencia}
          onAvancarTemporada={avancarTemporada}
          onSelecionarClube={selecionarNovoClube}
          onReset={resetForm}
          onMudarFocoTreino={handleMudarFocoTreino}
          objetivoTemporada={objetivoTemporada}
          contrato={contrato}
          onMudarObjetivo={setObjetivoTemporada}
          resultadoDraft={resultadoDraft}
          onConfirmarDraft={confirmarDraft}
          onInscreverDraft={inscreverNoDraft}
          rotaCarreira={rotaCarreira}
          temporadasUniversidade={temporadasUniversidade}
          onEscolherUniversidade={escolherUniversidade}
        />
      )}
    </main>
  );
}