import React, { useState, useEffect } from "react";
import { Routes, Route } from "react-router-dom";
import Layout from "./components/layout/Layout";
import Dashboard from "./pages/Dashboard";
import Body from "./pages/Body";
import Sessions from "./pages/Sessions";
import SessionDetail from "./pages/SessionDetail";
import Agents from "./pages/AgentsPage";
import AgentDetail from "./pages/AgentDetail";
import Settings from "./pages/Settings";
import LLMLogs from "./pages/LLMLogs";
import LLMLogDetail from "./pages/LLMLogDetail";
import EvidentlyAnalytics from "./pages/EvidentlyAnalytics";
import EvidentlyAnalyticsReport from "./pages/EvidentlyAnalyticsReport";
import { ThemeProvider } from "./context/ThemeContext";
import { useKeycloak } from "@react-keycloak/web";
import { useLocation, useNavigate } from "react-router-dom";
import AppProvidersWrapper from "./context/AppProvidersWrapper";
import { LLMLogsProvider } from "./context/LLMLogsContext";
import ModelsComponent from "./pages/models/index";
import GlobalPolicy from "./pages/guardrails/GlobalPolicy";
// import AgentPolicy from "./pages/guardrails/AgentPolicy";
import { AgentsProvider } from "./context/AgentsContext";
import Providers from "./pages/Providers";
import LoadingScreen from "./components/LoadingScreen";
import AgentPolicyPage from "./pages/AgentPolicyPage";
import AgentGatewayPolicies from "./pages/ManagePolicy/Agentgatewaypolicies";

function App() {
  const { keycloak, initialized } = useKeycloak();

  const location = useLocation();
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const handleAuthentication = async () => {
      try {
        if (!initialized) {
          return;
        }

        // Store current path before any authentication checks
        const currentPath = location.pathname + location.search;
        if (currentPath !== "/") {
          sessionStorage.setItem("redirectPath", currentPath);
        }

        if (!keycloak.authenticated) {
          await keycloak.login({
            redirectUri: window.location.origin + currentPath,
            prompt: "login",
          });
        } else {
          // Handle redirect after successful authentication
          const redirectPath = sessionStorage.getItem("redirectPath");
          if (redirectPath && redirectPath !== "/") {
            sessionStorage.removeItem("redirectPath");
            navigate(redirectPath);
          }
        }
      } catch (error: any) {
        console.error("Authentication error:", error);
        if (error.name === "NetworkError" || error.message.includes("502")) {
          setTimeout(() => {
            const currentPath = location.pathname + location.search;
            keycloak.login({
              redirectUri: window.location.origin + currentPath,
              prompt: "login",
            });
          }, 2000);
        }
      } finally {
        setIsLoading(false);
      }
    };

    handleAuthentication();
  }, [keycloak, initialized, location.pathname, location.search, navigate]);

  if (isLoading) {
    return <LoadingScreen />;
  }
  return keycloak.authenticated ? (
    <ThemeProvider>
      <AppProvidersWrapper>
        <LLMLogsProvider>
          <AgentsProvider>
            <Layout>
              <Routes>
                <Route path="/" element={<Dashboard />} />
                <Route path="/agents" element={<Agents />} />
                <Route path="/agents/:agentId" element={<AgentDetail />} />
                <Route path="/sessions" element={<Sessions />} />
                <Route
                  path="/sessions/:sessionId"
                  element={<SessionDetail />}
                />
                <Route path="/ll-mlogs" element={<LLMLogs />} />
                <Route path="/ll-mlogs/:logId" element={<LLMLogDetail />} />
                <Route path="/settings" element={<Settings />} />
                <Route path="/analytics" element={<EvidentlyAnalytics />} />
                <Route path="/models" element={<ModelsComponent />} />
                <Route
                  path="/guardrails-globalPolicy"
                  element={<GlobalPolicy />}
                />
                {/* <Route path="/guardrails-agent" element={<AgentPolicy />} /> */}
                <Route
                  path="/analytics/:jobId"
                  element={<EvidentlyAnalyticsReport />}
                />
                <Route path="/providers" element={<Providers />} />
                <Route path="/playground" element={<Body />} />
                <Route path="/manage-policy" element={<AgentGatewayPolicies />} />
                <Route path="/agent-policy/:agentId" element={<AgentPolicyPage />} />
              </Routes>
            </Layout>
          </AgentsProvider>
        </LLMLogsProvider>
      </AppProvidersWrapper>
    </ThemeProvider>
  ) : (
    <LoadingScreen />
  );
}

export default App;
