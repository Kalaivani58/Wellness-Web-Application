import React, { useState, useEffect } from "react";
import {
  Box,

} from "@mui/material";
import FeedbackOverviewCard from "./FeedbackOverviewCard/FeedbackOverviewCard";
import FeedbackByServiceCard from "./FeedbackByServiceCard/FeedbackByServiceCard";
import RatingDistributionCard from "./RatingDistributionCard/RatingDistributionCard";
import SentimentAnalysisCard from "./SentimentAnalysisCard/SentimentAnalysisCard";
import FeedbackAnalysisCard from "./FeedbackAnalysisCard/FeedbackAnalysisCard";
import RatingsByCategoryCard from "./RatingByCategoryCard/RatingsByCategoryCard";
import { apiGet } from "../../../../../services/ApiServices";
import * as API from "../../../../../constants/api";
import { useUserContext } from "../../../../../context/UserContext";
import "./Dashboard.scss";

interface Branch {
  branch_id: number;
  name: string;
}

interface Entity {
  entity_id: number;
  entity_name: string;
}

interface SelectedFilters {
  entity: number | undefined;
  branch: number[];
}

const Dashboard: React.FC = () => {
  const [entities, setEntities] = useState<Entity[]>([]);
  const [branches, setBranches] = useState<Branch[]>([]);
  const [selectedFilters, setSelectedFilters] = useState<SelectedFilters>({
    entity: undefined,
    branch: [],
  });
  const [refreshData, setRefreshData] = useState(false);
  const { userRole } = useUserContext();

  const fetchEntities = () => {
    apiGet(API.GET_ENTITIES)
      .then((res) => {
        if (res?.status?.code === 1000 && Array.isArray(res.data.entities)) {
          setEntities(res.data.entities);
          if (res.data.entities.length > 0) {
            setSelectedFilters((prev) => ({
              ...prev,
              entity: res.data.entities[0].entity_id,
            }));
          }
        }
      })
      .catch(() => console.error("Failed to fetch entities"));
  };

  const fetchBranches = (searchQuery: string = "") => {
    const url = `${API.GET_BRANCHES_LIST}?searchQuery=${encodeURIComponent(
      searchQuery
    )}`;

    apiGet(url)
      .then((response) => {
        const statusCode: number = response?.status?.code;
        if (statusCode === 1000) {
          const branchesList = response?.data.branches;
          setBranches(branchesList);
          if (branchesList?.length) {
            setSelectedFilters((prev) => ({
              ...prev,
              branch: [branchesList[0].branch_id],
            }));
          }
        } else {
          setBranches([]);
          console.error(response?.status?.message || "Failed to fetch branches");
        }
      })
      .catch(() => {
        setBranches([]);
        console.error("Error occurred while fetching branches. Please try again.");
      });
  };

  useEffect(() => {
    if (userRole === "superadmin") {
      fetchEntities();
      fetchBranches();
    } else if (userRole === "admin") {
      fetchBranches();
    }
  }, [userRole]);

  useEffect(() => {
    if (selectedFilters.entity) {
    }
  }, [selectedFilters.entity]);



  const branchId = selectedFilters.branch.length > 0 ? selectedFilters.branch[0] : null;

  return (
    <Box className="feedback-dashboard">
      
     
      <Box className="feedback-dashboard-grid">
        <FeedbackOverviewCard
          branchId={branchId}
          refreshData={refreshData}
          setRefreshData={setRefreshData}
        />
        <FeedbackByServiceCard
          branchId={branchId}
          refreshData={refreshData}
          setRefreshData={setRefreshData}
        />
        <RatingDistributionCard
          branchId={branchId}
          refreshData={refreshData}
          setRefreshData={setRefreshData}
        />
        <SentimentAnalysisCard
          branchId={branchId}
          refreshData={refreshData}
          setRefreshData={setRefreshData}
        />
        <FeedbackAnalysisCard
          branchId={branchId}
          refreshData={refreshData}
          setRefreshData={setRefreshData}
        />
        <RatingsByCategoryCard
          branchId={branchId}
          refreshData={refreshData}
          setRefreshData={setRefreshData}
        />
      </Box>
    </Box>
  );
};

export default Dashboard;