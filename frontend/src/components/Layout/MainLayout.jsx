import Sidebar from "./Sidebar";
import { motion } from "framer-motion";

const MainLayout = ({ children }) => {
  return (
    <div className="min-h-screen">
      <Sidebar />
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.3 }}
        className="ml-80"
      >
        <main className="min-h-screen p-8 page-transition">{children}</main>
      </motion.div>
    </div>
  );
};

export default MainLayout;
