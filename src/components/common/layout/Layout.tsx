import React from "react";
import { Header } from "../Header/Header";
import { Footer } from "../Footer/Footer";
import { IContactInfo } from "@/types/portfolio";
import "./Layout.css";

interface ILayoutProps {
  children: React.ReactNode;
  contactInfo: IContactInfo;
}

export const Layout: React.FC<ILayoutProps> = ({ children, contactInfo }) => {
  return (
    <div className="layout-container-ly">
      <Header />
      <main className="layout-main-ly">{children}</main>
      <Footer contactInfo={contactInfo} />
    </div>
  );
};
