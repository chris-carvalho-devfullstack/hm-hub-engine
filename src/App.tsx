import { Navigate, Route, Routes } from "react-router";
import { AppShell } from "./components/layout/AppShell";
import { DashboardPage } from "./pages/DashboardPage";
import { LaudosPage } from "./pages/LaudosPage";
import { ModulePage } from "./pages/ModulePage";

export default function App() {
  return (
    <Routes>
      <Route element={<AppShell />}>
        <Route index element={<DashboardPage />} />
        <Route path="laudos" element={<LaudosPage />} />
        <Route
          path="laudos/novo"
          element={
            <ModulePage
              eyebrow="DOCUMENTOS"
              title="Novo laudo"
              description="Selecione um template para iniciar a elaboração de um documento técnico."
              iconName="file-plus-2"
              bullets={["Selecionar o template CAIXA SIMIL", "Carregar informações de cadastros existentes", "Iniciar um rascunho com salvamento automático"]}
            />
          }
        />
        <Route
          path="templates"
          element={<ModulePage eyebrow="BIBLIOTECA" title="Templates" description="Biblioteca de modelos disponíveis para elaboração de laudos." iconName="files" bullets={["Templates oficiais", "Templates personalizados", "Modelos favoritos e recentes"]} />}
        />
        <Route
          path="templates/novo"
          element={<ModulePage eyebrow="CONSTRUTOR" title="Gerador visual de templates" description="Construa modelos documentais com campos, seções, fórmulas e regras de exibição." iconName="blocks" bullets={["Estrutura declarativa em JSON", "Campos e grupos reutilizáveis", "Pré-visualização do documento"]} />}
        />
        <Route
          path="versionamento"
          element={<ModulePage eyebrow="CONTROLE DOCUMENTAL" title="Versionamento" description="Histórico, comparação e restauração de versões dos laudos." iconName="history" bullets={["Histórico imutável", "Comparação de alterações", "Restauração criando uma nova versão"]} />}
        />
        <Route
          path="publicacoes"
          element={<ModulePage eyebrow="COMPARTILHAMENTO" title="Publicações" description="Gerencie páginas de laudos compartilhadas por link e QR Code." iconName="qr-code" bullets={["Links públicos ou protegidos", "QR Codes por documento", "Revogação de publicações"]} />}
        />
        <Route
          path="cadastros"
          element={<ModulePage eyebrow="DADOS REUTILIZÁVEIS" title="Cadastros" description="Centralize empresas, engenheiros, clientes, imóveis e vistorias para reduzir a digitação nos laudos." iconName="database" bullets={["Empresas e escritórios", "Engenheiros e responsáveis técnicos", "Clientes, imóveis e vistorias"]} />}
        />
        <Route
          path="configuracoes"
          element={<ModulePage eyebrow="PREFERÊNCIAS" title="Configurações" description="Configure a organização, os profissionais, as assinaturas e a identidade visual dos documentos." iconName="settings-2" bullets={["Dados da organização", "Profissionais e permissões", "Logotipos e identidade visual"]} />}
        />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  );
}
