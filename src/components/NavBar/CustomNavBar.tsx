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
  showSearchBar?: boolean;
  onSearch?: (query: string) => void;
  onNotificationClick?: () => void;
  onProfileClick?: () => void;
  onSidebarToggle?: (value: boolean) => void;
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
    const newValue = !menuOpen;
    setMenuOpen(newValue);
    if (onSidebarToggle) {
      onSidebarToggle(newValue);
    }
  };

  return (
    <AppBar position="static" className="navbar">
      <Toolbar className="toolbar">
        <Typography variant="h6" className="logo">
          <IconButton onClick={handleMenuToggle}>
            {menuOpen ? (
              <MenuOpen className="icon" />
            ) : (
              <Menu className="icon" />
            )}
          </IconButton>
          MyLogo
        </Typography>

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

        <div className="icon-container">
          <IconButton onClick={onNotificationClick}>
            <Notifications className="icon" />
          </IconButton>

          <IconButton onClick={onProfileClick}>
            <AccountCircle className="icon" />
          </IconButton>
        </div>
      </Toolbar>
    </AppBar>
  );
};

export default Navbar;
