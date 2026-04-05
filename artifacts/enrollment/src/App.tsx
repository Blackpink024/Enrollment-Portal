import { Switch, Route, Router as WouterRouter } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/not-found";
import Dashboard from "@/pages/Dashboard";
import Students from "@/pages/Students";
import EnrollmentRequests from "@/pages/EnrollmentRequests";
import EnrolledStudents from "@/pages/EnrolledStudents";
import Sections from "@/pages/Sections";
import AcademicYear from "@/pages/AcademicYear";
import Reports from "@/pages/Reports";
import Settings from "@/pages/Settings";
import Curriculum from "@/pages/Curriculum";
import Integration from "@/pages/Integration";
import ExchangeRequests from "@/pages/ExchangeRequests";

const queryClient = new QueryClient();

function Router() {
  return (
    <Switch>
      <Route path="/" component={Dashboard} />
      <Route path="/students" component={Students} />
      <Route path="/enrollment-requests" component={EnrollmentRequests} />
      <Route path="/enrolled-students" component={EnrolledStudents} />
      <Route path="/sections" component={Sections} />
      <Route path="/academic-year" component={AcademicYear} />
      <Route path="/reports" component={Reports} />
      <Route path="/curriculum" component={Curriculum} />
      <Route path="/integration" component={Integration} />
      <Route path="/exchange-requests" component={ExchangeRequests} />
      <Route path="/settings" component={Settings} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
          <Router />
        </WouterRouter>
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
