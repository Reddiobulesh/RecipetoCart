import { Outlet } from "react-router-dom";
import Footer from "../components/Footer";

const CustomerLayout = () => {
  return (
    <div className="customer-app-layout">
      <Outlet />
      <Footer />
    </div>
  );
};

export default CustomerLayout;
