import { BrowserRouter } from "react-router-dom";
import { Provider } from "react-redux";
import { Toaster } from "sonner";
import MainRoutes from "./app/Routes";
import ScrollToTop from "./components/shared/ScrollToTop";
import { TooltipProvider } from "./components/ui/tooltip";
import store from "./redux/store";

export default function App() {
  return (
    <Provider store={store}>
      <BrowserRouter>
        <TooltipProvider>
          <ScrollToTop />
          <MainRoutes />
          <Toaster position="top-right" richColors closeButton />
        </TooltipProvider>
      </BrowserRouter>
    </Provider>
  );
}
