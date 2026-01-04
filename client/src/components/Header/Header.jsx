import React, { useState, useEffect } from "react";
import "./Header.css";
import { BiMenuAltRight } from "react-icons/bi";
import { getMenuStyles } from "../../utils/common";
import useHeaderColor from "../../hooks/useHeaderColor";
import OutsideClickHandler from "react-outside-click-handler";
import { Link, NavLink } from "react-router-dom";
import { useAuth0 } from "@auth0/auth0-react";
import ProfileMenu from "../ProfileMenu/ProfileMenu";
import AddPropertyModal from "../AddPropertyModal/AddPropertyModal";
import useAuthCheck from "../../hooks/useAuthCheck.jsx";

const Header = () => {
  const [menuOpened, setMenuOpened] = useState(false);
  const headerColor = useHeaderColor();
  const [modalOpened, setModalOpened] = useState(false);
  const { loginWithRedirect, isAuthenticated, user, logout, isLoading: authLoading } = useAuth0();
  const { validateLogin } = useAuthCheck();


  const handleAddPropertyClick = () => {
    if (validateLogin()) {
      setModalOpened(true);
    }
  };

  // Listen for custom event to open modal
  useEffect(() => {
    const handleOpenModal = () => {
      handleAddPropertyClick();
    };
    window.addEventListener('openAddPropertyModal', handleOpenModal);
    return () => {
      window.removeEventListener('openAddPropertyModal', handleOpenModal);
    };
  }, [isAuthenticated]);

  return (
    <section className="h-wrapper" style={{ background: headerColor }}>
      <div className="flexCenter innerWidth paddings h-container">
        {/* logo */}
        <Link to="/">
          <img src="/logo.png" alt="logo" width={180} style={{ height: "auto" }} />
        </Link>

        {/* menu */}
        <OutsideClickHandler
          onOutsideClick={() => {
            setMenuOpened(false);
          }}
        >
          <div
            // ref={menuRef}
            className="flexCenter h-menu"
            style={getMenuStyles(menuOpened)}
          >
            <NavLink to="/properties">Properties</NavLink>

            <a href={`mailto:${import.meta.env.VITE_CONTACT_EMAIL || "contact@mapnest.com"}`}>Contact</a>

            {/* add property */}
            <div onClick={handleAddPropertyClick}>Add Property</div>
            <AddPropertyModal opened={modalOpened} setOpened={setModalOpened} />
            {/* login button */}
            {authLoading ? (
              <button className="button" disabled>Loading...</button>
            ) : !isAuthenticated ? (
              <button 
                className="button" 
                onClick={() => loginWithRedirect({
                  authorizationParams: {
                    redirect_uri: "http://localhost:5173"
                  }
                })}
              >
                Login
              </button>
            ) : user ? (
              <ProfileMenu user={user} logout={logout} />
            ) : (
              <button className="button" disabled>Loading...</button>
            )}
          </div>
        </OutsideClickHandler>

        {/* for medium and small screens */}
        <div
          className="menu-icon"
          onClick={() => setMenuOpened((prev) => !prev)}
        >
          <BiMenuAltRight size={30} />
        </div>
      </div>
    </section>
  );
};

export default Header;
