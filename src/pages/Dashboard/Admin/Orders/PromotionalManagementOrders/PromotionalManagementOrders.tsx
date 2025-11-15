import React, { useState } from "react";
import OrderList from "./OrderList/OrderList";
import CustomAlert from "../../../../../components/Alert/CustomAlert";
import { apiGet, apiPost, apiPut } from "../../../../../services/ApiServices";
import * as API from "../../../../../constants/api";


const PromotionalManagementOrders: React.FC = () => {
    const [isAlertVisible, setIsAlertVisible] = useState(false);
    const [alertMessage, setAlertMessage] = useState("");
    const [alertSeverity, setAlertSeverity] = useState<
        "error" | "warning" | "info" | "success"
    >("success");

    const showAlert = (
        message: string,
        severity: "error" | "warning" | "info" | "success"
    ) => {
        setIsAlertVisible(true);
        setAlertMessage(message);
        setAlertSeverity(severity);
    };

    const createOrder = (orderData: any, callback?: () => void) => {
        apiPost(API.CREATE_ORDER_API, orderData)
            .then((res) => {
                if (res?.status?.code === 1000) {
                    showAlert("Order created successfully", "success");
                    if (callback) callback();
                } else {
                    showAlert(
                        res?.status?.message || "Failed to create order.",
                        "error"
                    );
                }
            })
            .catch(() => {
                showAlert("Error occurred while creating order.", "error");
            });
    };

    const updateOrder = (orderId: string | number, orderData: any, callback?: () => void) => {
        apiPut(API.updateOrderApi(orderId), orderData)
            .then((res) => {
                if (res?.status?.code === 1000) {
                    showAlert("Order updated successfully", "success");
                    if (callback) callback();
                } else {
                    showAlert(
                        res?.status?.message || "Failed to update order.",
                        "error"
                    );
                }
            })
            .catch(() => {
                showAlert("Error occurred while updating order.", "error");
            });
    };

    const fetchAllOrders = (params: any, callback: (data: any[]) => void) => {
        apiGet(`${API.GET_ALL_ORDERS_API}?${params}`)
            .then((res) => {
                if (res?.status?.code === 1000 && Array.isArray(res.data)) {
                    if (callback) callback(res.data);
                } else {
                    showAlert(
                        res?.status?.message || "Failed to fetch orders.",
                        "error"
                    );
                }
            })
            .catch(() => {
                showAlert("Error occurred while fetching orders.", "error");
            });
    };

    const fetchOrderById = (orderId: string | number, callback: (data: any) => void) => {
        apiGet(API.getOrderByIdApi(orderId))
            .then((res) => {
                if (res?.status?.code === 1000) {
                    if (callback) callback(res.data);
                } else {
                    showAlert(
                        res?.status?.message || "Failed to fetch order details.",
                        "error"
                    );
                }
            })
            .catch(() => {
                showAlert("Error occurred while fetching order details.", "error");
            });
    };

    return (
        <>
            <CustomAlert
                message={alertMessage}
                severity={alertSeverity}
                isVisible={isAlertVisible}
                onClose={() => setIsAlertVisible(false)}
            />
            <OrderList
                createOrder={createOrder}
                updateOrder={updateOrder}
                fetchAllOrders={fetchAllOrders}
                fetchOrderById={fetchOrderById}
            />
        </>
    )
}

export default PromotionalManagementOrders;