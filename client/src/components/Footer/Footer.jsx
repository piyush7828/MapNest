import React from "react";
import "./Footer.css";
const Footer = () => {
  return (
    <div className="f-wrapper">
      <div className="paddings innerWidth f-container">
        <div className="flexStart f-top">
          <div className="flexColStart f-left">
            <img src="/logo.png" alt="MapNest logo" width={180} style={{ height: "auto" }} />
            <span className="secondaryText" style={{ marginTop: "1rem" }}>
              Find your perfect property with ease
            </span>
          </div>

          <div className="flexColStart f-middle">
            <span className="primaryText" style={{ fontSize: "1.2rem", marginBottom: "1rem" }}>Quick Links</span>
            <a href="/" style={{ textDecoration: "none", color: "inherit", marginBottom: "0.5rem" }}>Home</a>
            <a href="/properties" style={{ textDecoration: "none", color: "inherit", marginBottom: "0.5rem" }}>Properties</a>
            <a href="#residencies" style={{ textDecoration: "none", color: "inherit", marginBottom: "0.5rem" }}>Browse</a>
          </div>

          <div className="flexColStart f-right">
            <span className="primaryText" style={{ fontSize: "1.2rem", marginBottom: "1rem" }}>Contact</span>
            <span className="secondaryText" style={{ marginBottom: "0.5rem" }}>Email: info@mapnest.com</span>
            <span className="secondaryText" style={{ marginBottom: "0.5rem" }}>Phone: +1 (555) 123-4567</span>
            <span className="secondaryText">© 2024 MapNest. All rights reserved.</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Footer;
