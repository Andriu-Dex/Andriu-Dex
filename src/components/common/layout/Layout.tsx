import React from "react";
import { Header } from "../header/header";
import { Footer } from "../footer/Footer";
import { IContactInfo } from "@/types/portfolio";
import styles from "./Layout.module.css";

interface ILayoutProps {
  children: React.ReactNode;
  contactInfo: IContactInfo;
}

export const Layout: React.FC<ILayoutProps> = ({ children, contactInfo }) => {
  return (
    <div className={styles.layoutContainer}>
      <Header />
      <main className={styles.layoutMain}>{children}</main>
      <Footer contactInfo={contactInfo} />
    </div>
  );
};
