import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/NotFound";
import { Route, Switch } from "wouter";
import ErrorBoundary from "./components/ErrorBoundary";
import { ThemeProvider } from "./contexts/ThemeContext";
import Login from "./pages/Login";
import Summary from "./pages/Summary";
import Projects from "./pages/Projects";
import Activities from "./pages/Activities";
import CreateRequest from "./pages/CreateRequest";
import PendingBudget from "./pages/PendingBudget";
import DeputyApprove from "./pages/DeputyApprove";
import DirectorApprove from "./pages/DirectorApprove";
import MyRequests from "./pages/MyRequests";
import ReturnMoney from "./pages/ReturnMoney";
import AllRequests from "./pages/AllRequests";
import GoogleSheetsSync from "./pages/GoogleSheetsSync";

function Router() {
  return (
    <Switch>
      <Route path="/" component={Login} />
      <Route path="/dashboard" component={Summary} />
      <Route path="/dashboard/projects" component={Projects} />
      <Route path="/dashboard/activities" component={Activities} />
      <Route path="/dashboard/create-request" component={CreateRequest} />
      <Route path="/dashboard/pending-budget" component={PendingBudget} />
      <Route path="/dashboard/deputy-approve" component={DeputyApprove} />
      <Route path="/dashboard/director-approve" component={DirectorApprove} />
      <Route path="/dashboard/my-requests" component={MyRequests} />
      <Route path="/dashboard/all-requests" component={AllRequests} />
      <Route path="/dashboard/return-money" component={ReturnMoney} />
      <Route path="/dashboard/google-sheets-sync" component={GoogleSheetsSync} />
      <Route path="/404" component={NotFound} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider defaultTheme="light">
        <TooltipProvider>
          <Toaster />
          <Router />
        </TooltipProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}

export default App;
