import Link from "next/link";
import { useEffect, useState } from "react";

import Logo from "@components/Logo";
import NavLinkCollapse from "@components/Navbar/NavLinkCollapse";
import { logout } from "@context/user";
import { isFeatureEnabled } from "../../lib/clientConfig";

export default function NavBar() {
  // Posição Microgeo (specs/017): módulo nativo da v2, lido da configuração no cliente.
  const [microgeoEnabled, setMicrogeoEnabled] = useState(false);
  useEffect(() => setMicrogeoEnabled(isFeatureEnabled("microgeoPosition")), []);
  // Webchat IA (specs/018): módulo nativo da v2, lido da configuração no cliente.
  const [webchatEnabled, setWebchatEnabled] = useState(false);
  useEffect(() => setWebchatEnabled(isFeatureEnabled("webchat")), []);
  const [aiAnalysisEnabled, setAiAnalysisEnabled] = useState(false);
  useEffect(() => setAiAnalysisEnabled(isFeatureEnabled("aiAnalysis")), []);

  return (
    <nav className="navbar-vertical navbar">
      <div className="nav-scroller">
        <Link href="/">
          <a className="navbar-brand">
            <Logo theme="white" />
          </a>
        </Link>

        <ul className="navbar-nav flex-column" id="sideNavbar">
          <li className="nav-item">
            <Link href="/analises">
              <a className="nav-link">
                <i className="nav-icon fe fe-pie-chart me-2"></i>Análises
              </a>
            </Link>
          </li>

          <li className="nav-item">
            <a className="nav-link" href="/nutricao-de-plantas">
              <i className="nav-icon fe fe-droplet me-2"></i>Manutenção e
              nutrição de plantas
            </a>
          </li>

          <li className="nav-item">
            <a
              className="nav-link"
              href="/construcao-e-manutencao-de-perfil-de-solo"
            >
              <i className="nav-icon fe fe-layers me-2"></i>
              Fertilidade e construção de perfil de solo
            </a>
          </li>

          {microgeoEnabled && (
            <li className="nav-item">
              <a className="nav-link" href="/posicao-microgeo">
                <i className="nav-icon fe fe-target me-2"></i>Posicionamento Microgeo
              </a>
            </li>
          )}

          <li className="nav-item">
            <NavLinkCollapse
              title={"Usuários"}
              id={"usuarios"}
              icon={<i className="nav-icon fe fe-user me-2"></i>}
            >
              <ul className="nav flex-column mb-2">
                <li className="nav-item">
                  <Link href="/administradores">
                    <a className="nav-link">Administradores</a>
                  </Link>
                </li>

                <li className="nav-item">
                  <Link href="/consultores">
                    <a className="nav-link">Consultores</a>
                  </Link>
                </li>

                <li className="nav-item">
                  <Link href="/registro-de-consultores">
                    <a className="nav-link">Registros de consultores</a>
                  </Link>
                </li>

                <li className="nav-item">
                  <Link href="/produtores">
                    <a className="nav-link">Produtores</a>
                  </Link>
                </li>
              </ul>
            </NavLinkCollapse>
          </li>

          <li className="nav-item">
            <Link href="/produtos">
              <a className="nav-link">
                <i className="nav-icon fe fe-book me-2"></i>Produtos
              </a>
            </Link>
          </li>

          {/* <li className="nav-item">
            <NavLinkCollapse
              title={"Produtos"}
              id={"produtos"}
              icon={<i className="nav-icon fe fe-book me-2"></i>}
            >
              <ul className="nav flex-column mb-2">
                <li className="nav-item">
                  <Link href="/produtos">
                    <a className="nav-link">Produtos</a>
                  </Link>
                </li>

                <li className="nav-item">
                  <Link href="/categorias">
                    <a className="nav-link">Categorias</a>
                  </Link>
                </li>
              </ul>
            </NavLinkCollapse>
          </li> */}

          <li className="nav-item">
            <Link href="/bio-estacoes">
              <a className="nav-link">
                <i className="nav-icon fe fe-map-pin me-2"></i>Bio Estações
              </a>
            </Link>
          </li>

          <li className="nav-item">
            <Link href="/precos-microgeo">
              <a className="nav-link">
                <i className="nav-icon fe fe-dollar-sign me-2"></i>Produtos
                Microgeo
              </a>
            </Link>
          </li>

          {/* Descomentar para Sprint 04 */}
          {/* <li className="nav-item">
            <Link href="/dimensionamento-bem">
              <a className="nav-link">
                <i className="nav-icon fe fe-pie-chart me-2"></i>Dimensionamento BEM
              </a>
            </Link>
          </li> */}

          <li className="nav-item">
            <Link href="/culturas">
              <a className="nav-link">
                <i className="nav-icon fe fe-feather me-2"></i>Culturas
              </a>
            </Link>
          </li>

          {/* <li className="nav-item">
            <Link href="/nutrientes">
              <a className="nav-link">
                <i className="nav-icon fe fe-book me-2"></i>Nutrientes
              </a>
            </Link>
          </li> */}

          <li className="nav-item">
            <Link href="/regioes">
              <a className="nav-link">
                <i className="nav-icon fe fe-map me-2"></i>Regiões
              </a>
            </Link>
          </li>

          <li className="nav-item">
            <Link href="/revendas">
              <a className="nav-link">
                <i className="nav-icon fe fe-shopping-cart me-2"></i>Revendas
              </a>
            </Link>
          </li>

          <li className="nav-item">
            <NavLinkCollapse
              title={"Materias"}
              id={"materiais"}
              icon={<i className="nav-icon fe fe-file me-2"></i>}
            >
              <ul className="nav flex-column mb-2">
                <li className="nav-item">
                  <Link href="/materiais">
                    <a className="nav-link">Materiais</a>
                  </Link>
                </li>

                <li className="nav-item">
                  <Link href="/categorias-de-materiais">
                    <a className="nav-link">Categorias</a>
                  </Link>
                </li>
              </ul>
            </NavLinkCollapse>
          </li>

          <li className="nav-item">
            <a className="nav-link" href="/custo-de-producao">
              <i className="nav-icon fe fe-dollar-sign me-2"></i>Custo de
              produção
            </a>
          </li>

          <li className="nav-item">
            <a className="nav-link" href="/custo-tmf-calcario">
              <i className="nav-icon fe fe-dollar-sign me-2"></i>Investimento
              TMF x Concorrente
            </a>
          </li>

          <li className="nav-item">
            <NavLinkCollapse
              title={"Configurações"}
              id={"configuracoes"}
              icon={<i className="nav-icon fe fe-settings me-2"></i>}
            >
              <ul className="nav flex-column mb-2">
                <li className="nav-item">
                  <Link href="/termos">
                    <a className="nav-link">Termos</a>
                  </Link>
                </li>

                <li className="nav-item">
                  <Link href="/contato">
                    <a className="nav-link">Contato</a>
                  </Link>
                </li>

                <li className="nav-item">
                  <Link href="/personalizacao-resultados">
                    <a className="nav-link">Personalização de Resultados</a>
                  </Link>
                </li>

                <li className="nav-item">
                  <Link href="/limites-boro">
                    <a className="nav-link">Limites de Boro</a>
                  </Link>
                </li>

                {webchatEnabled && (
                  <li className="nav-item">
                    <Link href="/webchat-ia">
                      <a className="nav-link">Webchat IA</a>
                    </Link>
                  </li>
                )}

                {aiAnalysisEnabled && (
                  <li className="nav-item">
                    <Link href="/analise-ia">
                      <a className="nav-link">Análise IA</a>
                    </Link>
                  </li>
                )}
              </ul>
            </NavLinkCollapse>
          </li>

          <li className="nav-item">
            <div className="nav-divider"></div>
          </li>

          <li className="nav-item mb-4">
            <Link href="/login">
              <a className="nav-link" onClick={logout}>
                <i className="nav-icon fe fe-log-out me-2"></i>Sair
              </a>
            </Link>
          </li>
        </ul>
      </div>
    </nav>
  );
}
