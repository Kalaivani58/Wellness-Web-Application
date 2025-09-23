import React, { useEffect, useState } from "react";
import {
  Card,
  CardContent,
  CardHeader,
  Box,
  Select,
  MenuItem,
  SelectChangeEvent,
} from "@mui/material";

// import MoreVertIcon from '@mui/icons-material/MoreVert';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  ResponsiveContainer,
  ReferenceLine,
} from "recharts";
import "./ItemUsageCard.scss";
import cornerselection from "../../../../../../../assets/media/gif/cornerselection.gif";
import { apiGet } from "../../../../../../../services/ApiServices";
import * as API from "../../../../../../../constants/api";
import CustomAlert from "../../../../../../../components/Alert/CustomAlert";

interface ItemUsageCardProps {
  branchId: number | null;
  isDataChanged: boolean;
  setIsDataChanged: React.Dispatch<React.SetStateAction<boolean>>;
}

interface ItemUsageByService {
  service: string;
  count: number;
}

interface InventoryItem {
  id: number;
  itemName: string;
  sku: string;
  offerType: "Goodie" | "Voucher" | "Coupon" | "";
  image: string | File;
  description: string;
  vendorId: number | null;
  vendor: string;
  contactInfo?: string;
  mailId?: string;
  stock: number;
  threshold: number;
  status: boolean;
}

// const chartData = [
//   { service: "Pre-Sale", count: 56 },
//   { service: "Membership Renewal", count: 64 },
//   { service: "PT Session", count: 70 },
//   { service: "PT Renewal", count: 78 },
//   { service: "Classes", count: 70 },
//   { service: "Campaign", count: 37 },
// ];

interface CustomTickProps {
  x?: number;
  y?: number;
  payload?: {
    value: string;
  };
}

const CustomAxisTick: React.FC<CustomTickProps> = ({ x, y, payload }) => {
  if (!payload || x === undefined || y === undefined) return null;
  const words = payload.value.split(" ");

  return (
    <g transform={`translate(${x},${y + 7})`}>
      {words.map((word, i) => (
        <text
          key={i}
          x={0}
          y={i * 15}
          dy={16}
          textAnchor="middle"
          fill="#666"
          fontSize={12}
        >
          {word}
        </text>
      ))}
    </g>
  );
};

const ItemUsageCard: React.FC<ItemUsageCardProps> = ({
  branchId,
  isDataChanged,
  setIsDataChanged,
}) => {
  const [itemUsageByService, setItemUsageByService] = useState<
    ItemUsageByService[]
  >([]);
  const [inventory, setInventory] = useState<InventoryItem[]>([]);
  const [selectedItem, setSelectedItem] = useState<number | null>(null);
  const [isAlertVisible, setIsAlertVisible] = useState(false);
  const [alertMessage, setAlertMessage] = useState("");
  const [alertSeverity, setAlertSeverity] = useState<
    "error" | "warning" | "info" | "success"
  >("success");

  const showAlert = (
    message: string,
    severity: "error" | "warning" | "info" | "success"
  ) => {
    if (severity !== "error") {
      setIsAlertVisible(true);
      setAlertMessage(message);
      setAlertSeverity(severity);
    }
  };

  const handleSelectChange = (event: SelectChangeEvent<string>) => {
    setSelectedItem(Number(event.target.value));
  };

  const fetchInventoryItems = () => {
    if (!branchId) {
      showAlert("Branch ID is required to fetch inventory items.", "error");
      return;
    }

    const params = new URLSearchParams();
    params.append("branchId", branchId.toString());

    apiGet(`${API.GET_INVENTORY_ITEMS_API}?${params.toString()}`)
      .then((res) => {
        if (res?.status?.code === 1000 && Array.isArray(res.data.items)) {
          setInventory(res.data.items);
          if (res.data.items.length > 0) {
            setSelectedItem(res.data.items[0].id);
          }
          setIsDataChanged(false);
        } else {
          setInventory([]);
          showAlert(
            res?.status?.message || "Failed to fetch inventory items.",
            "error"
          );
        }
      })
      .catch(() => {
        setInventory([]);
        showAlert(
          "Error occurred while fetching inventory items. Please try again later.",
          "error"
        );
      });
  };

  useEffect(() => {
    if (branchId || isDataChanged) {
      fetchInventoryItems();
      fetchInventoryItemsByService();
    }
  }, [branchId, isDataChanged]);

  useEffect(() => {
    fetchInventoryItemsByService();
  }, [selectedItem]);

  const fetchInventoryItemsByService = () => {
    if (!branchId) return;
    const params = new URLSearchParams();
    params.append("branchId", branchId.toString());
    if (selectedItem) {
      params.append("itemId", selectedItem.toString());
    }

    apiGet(`${API.GET_ITEM_USAGE_BY_SERVICE_API}?${params.toString()}`)
      .then((res) => {
        if (
          res?.status?.code === 1000 &&
          Array.isArray(res?.data?.usageByService)
        ) {
          setItemUsageByService(
            res.data.usageByService as ItemUsageByService[]
          );
        } else {
          setItemUsageByService([]);
          showAlert(
            res?.status?.message ||
              "Failed to fetch inventory usage by service.",
            "error"
          );
        }
      })
      .catch(() => {
        setItemUsageByService([]);
        showAlert(
          "Error occurred while fetching inventory usage by service. Please try again later.",
          "error"
        );
      });
  };

  const yAxisDomain = [0, 100];
  const yAxisTicks = [0, 20, 40, 60, 80, 100, 100];

  return (
    <>
      <CustomAlert
        message={alertMessage}
        severity={alertSeverity}
        isVisible={isAlertVisible}
        onClose={() => setIsAlertVisible(false)}
      />
      <Card className="item-usage-card">
        <CardHeader
          avatar={
            <Box className="icon-cornerselection-action">
              <img
                src={cornerselection}
                alt="cornerselection icon"
                className="gif-cornerselection-action"
              />
            </Box>
          }
          title="Item Usage"
          className="card-header-title"
          action={
            <Box className="card-header-action">
              <Select
                value={selectedItem !== null ? selectedItem.toString() : ""}
                onChange={handleSelectChange}
                className="card-header-select"
                variant="outlined"
                displayEmpty
              >
                <MenuItem value="" disabled>
                  Select an Item
                </MenuItem>
                {inventory.map((item) => (
                  <MenuItem key={item.id} value={item.id.toString()}>
                    {item.itemName}
                  </MenuItem>
                ))}
              </Select>
            </Box>
          }
        />
        <CardContent className="item-usage-card-content">
          <Box className="chart-layout-container">
            <Box className="y-axis-container">
              <ResponsiveContainer width="100%" height={270}>
                <BarChart
                  data={itemUsageByService}
                  margin={{ top: 10, right: 0, left: -20, bottom: 20 }}
                >
                  <YAxis
                    domain={yAxisDomain}
                    axisLine={false}
                    tickLine={false}
                    tick={{ fontSize: 12, fill: "#666" }}
                    ticks={yAxisTicks}
                  />
                </BarChart>
              </ResponsiveContainer>
            </Box>

            <Box className="chart-scroll-container">
              <Box className="chart-wrapper">
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart
                    data={itemUsageByService}
                    margin={{ top: 10, right: 8, left: 8, bottom: 20 }}
                    barCategoryGap="20%"
                  >
                    <CartesianGrid strokeDasharray="3 3" vertical={false} />
                    <ReferenceLine y={0} stroke="#888888" strokeWidth={1.5} />
                    <XAxis
                      dataKey="service"
                      tickLine={false}
                      axisLine={false}
                      interval={0}
                      tick={<CustomAxisTick />}
                    />

                    <YAxis
                      domain={yAxisDomain}
                      ticks={yAxisTicks}
                      hide={true}
                    />
                    <Bar
                      dataKey="count"
                      className="bar"
                      radius={[4, 4, 4, 4]}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </Box>
            </Box>
          </Box>
        </CardContent>
      </Card>
    </>
  );
};

export default ItemUsageCard;
