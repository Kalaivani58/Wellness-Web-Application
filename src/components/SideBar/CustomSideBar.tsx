import React, { useState, ReactNode, useEffect } from "react";
import {
  List,
  ListItem,
  ListItemText,
  ListItemIcon,
  Collapse,
  IconButton,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
} from "@mui/material";
import { ExpandLess, ExpandMore, Logout } from "@mui/icons-material";
import "./CustomSidebar.scss";
import { useNavigate } from "react-router-dom";
import * as API from "../../constants/Api";
import CustomAlert from "../../components/Alert/CustomAlert";
import { apiPost } from "../../services/ApiServices";
import Cookies from "js-cookie";
import { useUserContext } from "../../context/UserContext";

type SubItem = {
  label: string;
  onClick: () => void;
  icon?: ReactNode;
};

type MainItem = {
  label: string;
  onClick?: () => void;
  icon?: ReactNode;
  subItems?: SubItem[];
};

type SidebarProps = {
  items: MainItem[];
  isVisible: boolean;
  defaultActiveItem?: string;
};

const Sidebar: React.FC<SidebarProps> = ({
  items,
  isVisible,
  defaultActiveItem,
}) => {
  const [openItems, setOpenItems] = useState<{ [key: string]: boolean }>({});
  const [openLogoutDialog, setOpenLogoutDialog] = useState(false);
  const { setIsAuthenticated, setHasLoggedOut } = useUserContext();
  const [activeItem, setActiveItem] = useState<string | null>(
    defaultActiveItem || null
  );
  const [isAlertVisible, setIsAlertVisible] = useState(false);
  const [alertMessage, setAlertMessage] = useState("");
  const [alertSeverity, setAlertSeverity] = useState<
    "error" | "warning" | "info" | "success"
  >("error");

  const showAlert = (
    message: string,
    severity: "error" | "warning" | "info" | "success"
  ) => {
    setIsAlertVisible(true);
    setAlertMessage(message);
    setAlertSeverity(severity);
  };
  const navigate = useNavigate();

  const handleToggle = (label: string) => {
    setOpenItems((prev) => ({
      ...prev,
      [label]: !prev[label],
    }));
  };

  const handleItemClick = (label: string, onClick: () => void) => {
    setActiveItem(label);
    onClick();
  };

  const handleLogout = () => {
    setOpenLogoutDialog(true);
  };

  useEffect(() => {
    setActiveItem(defaultActiveItem || null);
  }, [defaultActiveItem]);

  const handleConfirmLogout = () => {
    apiPost(API.LOGOUT_API, {})
      .then((data) => {
        if (data.status.code === 1000) {
          showAlert("Logout successful", "success");
          ["access_token", "user_role"].forEach((cookie) =>
            Cookies.remove(cookie, { path: "/" })
          );
          setIsAuthenticated(false);
          setHasLoggedOut(false);
          navigate("/login");
        } else {
          throw new Error(
            data.status.message || "Unexpected error occurred during logout"
          );
        }
      })
      .catch(() => {
        showAlert("Logout failed. Please try again.", "error");
      })
      .finally(() => {
        setOpenLogoutDialog(false);
      });
  };

  const handleCancelLogout = () => {
    showAlert("Logout failed. Please try again.", "error");
    setOpenLogoutDialog(false);
  };

  return (
    <div>
      <CustomAlert
        message={alertMessage}
        severity={alertSeverity}
        isVisible={isAlertVisible}
        onClose={() => setIsAlertVisible(false)}
      />
      <div className={`sidebar ${isVisible ? "visible" : "hidden"}`}>
        <List>
          {items.map((item) => (
            <div key={item.label}>
              <ListItem
                component="div"
                onClick={(e) => {
                  if (item.subItems) {
                    handleToggle(item.label);
                    e.stopPropagation();
                  } else {
                    handleItemClick(item.label, item.onClick);
                  }
                }}
                className="menu-item"
                sx={{
                  paddingTop: "0.25rem",
                  paddingBottom: "0.25rem",
                }}
              >
                {item.icon && (
                  <ListItemIcon className="menu-item-icon">
                    {React.cloneElement(item.icon as React.ReactElement, {
                      sx: { width: "0.8em" },
                    })}
                  </ListItemIcon>
                )}
                <ListItemText primary={item.label} className="menu-item-text" />
                {item.subItems && (
                  <IconButton
                    edge="end"
                    onClick={(e) => {
                      handleToggle(item.label);
                      e.stopPropagation();
                    }}
                    className="menu-item-toggle"
                  >
                    {openItems[item.label] ? <ExpandLess /> : <ExpandMore />}
                  </IconButton>
                )}
              </ListItem>
              {item.subItems && (
                <Collapse
                  in={openItems[item.label]}
                  timeout="auto"
                  unmountOnExit
                >
                  <List component="div" className="submenu-item-list">
                    {item.subItems.map((subItem) => (
                      <ListItem
                        component="div"
                        key={subItem.label}
                        onClick={() =>
                          handleItemClick(subItem.label, subItem.onClick)
                        }
                        className={`submenu-item ${
                          activeItem === subItem.label ? "active" : ""
                        }`}
                        sx={{
                          paddingLeft: "3rem",
                          paddingTop: "0.25rem",
                          paddingBottom: "0.25rem",
                        }}
                      >
                        <ListItemText
                          primary={subItem.label}
                          className="submenu-item-text"
                        />
                      </ListItem>
                    ))}
                  </List>
                </Collapse>
              )}
            </div>
          ))}
        </List>
        <Button
          variant="contained"
          color="secondary"
          onClick={handleLogout}
          className="logout-button"
          endIcon={<Logout />}
        >
          Logout
        </Button>
      </div>

      <Dialog
        open={openLogoutDialog}
        onClose={handleCancelLogout}
        aria-labelledby="logout-dialog-title"
        aria-describedby="logout-dialog-description"
        className="custom-dialog"
      >
        <DialogTitle id="logout-dialog-title">{"Logout"}</DialogTitle>
        <DialogContent>
          Are you sure you want to logout of the account?
        </DialogContent>
        <DialogActions>
          <Button
            onClick={handleCancelLogout}
            color="primary"
            variant="outlined"
          >
            Cancel
          </Button>
          <Button
            onClick={handleConfirmLogout}
            color="secondary"
            variant="contained"
          >
            Logout
          </Button>
        </DialogActions>
      </Dialog>
    </div>
  );
};

export default Sidebar;
