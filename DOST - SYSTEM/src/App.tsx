import { createBrowserRouter, Navigate, RouterProvider } from "react-router";
import { Dashboard } from "./dashboard";
import { ActivityView, InventoryView, MovementsView, ReportsView, StaffView } from "./views";
import { Workspace } from "./workspace";

const router = createBrowserRouter([
  {
    path: "/",
    Component: Workspace,
    children: [
      { index: true, Component: Dashboard },
      { path: "inventory", Component: InventoryView },
      { path: "movements", Component: MovementsView },
      { path: "reports", Component: ReportsView },
      { path: "activity", Component: ActivityView },
      { path: "users", Component: StaffView },
      { path: "*", element: <Navigate to="/" replace /> },
    ],
  },
]);

export default function App() {
  return <RouterProvider router={router} />;
}
