import React, { useState, ReactNode } from "react";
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
import { ExpandLess, ExpandMore } from "@mui/icons-material";
import "./CustomSidebar.scss";
import { useNavigate } from "react-router-dom";
import * as API from "../../constants/Api";
import CustomAlert from "../../components/Alert/CustomAlert";
import { apiPost } from "../../services/ApiServices";
import Cookies from "js-cookie";

type SubItem = {
  label: string;
  onClick: () => void;
  icon?: ReactNode;
};

type MainItem = {
  label: string;
  onClick: () => void;
  icon?: ReactNode;
  subItems?: SubItem[];
};

type SidebarProps = {
  items: MainItem[];
  isVisible: boolean;
};

const Sidebar: React.FC<SidebarProps> = ({ items, isVisible }) => {
  const [openItems, setOpenItems] = useState<{ [key: string]: boolean }>({});
  const [openLogoutDialog, setOpenLogoutDialog] = useState(false);
  const [activeItem, setActiveItem] = useState<string | null>(null);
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

  const handleConfirmLogout = () => {
    apiPost(API.LOGOUT_API, {})
      .then((data) => {
        switch (data.status.code) {
          case 1000:
            showAlert("Logout successful", "success");

            Cookies.remove("access_token", { path: "/" });
            Cookies.remove("user_role", { path: "/" });

            navigate("/login");
            break;

          default:
            showAlert(
              data.status.message || "Unexpected error occurred during logout",
              "error"
            );
            break;
        }
      })
      .catch((error) => {
        console.error("Logout failed:", error);
        showAlert("Logout failed. Please try again.", "error");
      })
      .finally(() => {
        setOpenLogoutDialog(false);
      });
  };

  const handleCancelLogout = () => {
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
                component="button"
                onClick={(e) => {
                  if (item.subItems) {
                    e.stopPropagation();
                    handleToggle(item.label);
                  } else {
                    handleItemClick(item.label, item.onClick);
                  }
                }}
                className="main-item"
                sx={{
                  paddingTop: "0.25rem",
                  paddingBottom: "0.25rem",
                }}
              >
                {item.icon && (
                  <ListItemIcon className="main-item-icon">
                    {React.cloneElement(item.icon as React.ReactElement, {
                      sx: { width: "0.8em" },
                    })}
                  </ListItemIcon>
                )}
                <ListItemText primary={item.label} className="main-item-text" />
                {item.subItems && (
                  <IconButton
                    edge="end"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleToggle(item.label);
                    }}
                    className="main-item-toggle"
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
                  <List component="div" className="subitem-list">
                    {item.subItems.map((subItem) => (
                      <ListItem
                        component="button"
                        key={subItem.label}
                        onClick={() =>
                          handleItemClick(subItem.label, subItem.onClick)
                        }
                        className={`subitem ${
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
                          className="subitem-text"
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
        <DialogTitle id="logout-dialog-title">{"Logout Account"}</DialogTitle>
        <DialogContent>
          Are you sure you want to logout of the account? Once you logout, you
          need to login again. Are you OK?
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
