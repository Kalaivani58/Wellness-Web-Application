// Navbar.tsx
import React, { useState } from "react";
import {
    AppBar,
    Toolbar,
    Typography,
    IconButton,
    InputBase,
  } from "@mui/material";
  import {
    Notifications,
    AccountCircle,
    Search,
    Menu,
    MenuOpen,
  } from "@mui/icons-material";
import "./CustomNavBar.scss";

type NavbarProps = {
  showSearchBar?: boolean; // true to display the search bar, false otherwise
  onSearch?: (query: string) => void; // Function to handle search input
  onNotificationClick?: () => void; // Function to handle notification icon click
  onProfileClick?: () => void; // Function to handle profile icon click
  onSidebarToggle?: (value: boolean) => void;  // Function to handle sidebar toggle
};

const Navbar: React.FC<NavbarProps> = ({
  showSearchBar = true,
  onSearch,
  onNotificationClick,
  onProfileClick,
  onSidebarToggle,
}) => {
  const [menuOpen, setMenuOpen] = useState(false);

  const handleSearch = (event: React.ChangeEvent<HTMLInputElement>) => {
    if (onSearch) {
      onSearch(event.target.value);
    }
  };

  const handleMenuToggle = () => {
    const newValue = !menuOpen; // Determine the new value
    setMenuOpen(newValue);
    if (onSidebarToggle) {
      onSidebarToggle(newValue); // Pass the boolean value
    }
  };
  

  return (
    <AppBar position="static" className="navbar">
      <Toolbar className="toolbar">

        {/* Logo and Menu Icon */}
        <Typography variant="h6" className="logo">
          <IconButton onClick={handleMenuToggle}>
            {menuOpen ? <MenuOpen className="icon" /> : <Menu className="icon" />}
          </IconButton>
          MyLogo
        </Typography>

        {/* Search Bar */}
        {showSearchBar && (
          <div className="search-container">
            <Search className="search-icon" />
            <InputBase
              placeholder="Search..."
              onChange={handleSearch}
              className="search-input"
            />
          </div>
        )}

        {/* Icons */}
        <div className="icon-container">
          {/* Notification Icon */}
          <IconButton onClick={onNotificationClick}>
            <Notifications className="icon"/>
          </IconButton>

          {/* Profile Icon */}
          <IconButton onClick={onProfileClick}>
            <AccountCircle className="icon" />
          </IconButton>
        </div>
      </Toolbar>
    </AppBar>
  );
};

export default Navbar;
