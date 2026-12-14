
import Link from "next/link";
import {
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  Grid,
  Stack,
  Typography,
} from "@mui/material";

import PersonAddAlt1Icon from "@mui/icons-material/PersonAddAlt1";
import AddShoppingCartIcon from "@mui/icons-material/AddShoppingCart";
import Inventory2OutlinedIcon from "@mui/icons-material/Inventory2Outlined";
import PersonSearchOutlinedIcon from "@mui/icons-material/PersonSearchOutlined";
import PeopleAltOutlinedIcon from "@mui/icons-material/PeopleAltOutlined";
import ReceiptLongOutlinedIcon from "@mui/icons-material/ReceiptLongOutlined";
import WarehouseOutlinedIcon from "@mui/icons-material/WarehouseOutlined";
import LocalShippingOutlinedIcon from "@mui/icons-material/LocalShippingOutlined";
import GroupsOutlinedIcon from "@mui/icons-material/GroupsOutlined";
import ArrowForwardRoundedIcon from "@mui/icons-material/ArrowForwardRounded";
import DashboardCustomizeOutlinedIcon from "@mui/icons-material/DashboardCustomizeOutlined";

const quickActions = [
  {
    title: "Add New Customer",
    description: "Register and manage a new customer.",
    href: "/customers",
    icon: <PersonAddAlt1Icon />,
    color: "#2563EB",
    bg: "#EFF6FF",
  },
  {
    title: "Create Sales Order",
    description: "Create and manage customer orders.",
    href: "/orders",
    icon: <AddShoppingCartIcon />,
    color: "#08916B",
    bg: "#ECFDF5",
  },
  {
    title: "Add New Product",
    description: "Expand your product catalogue.",
    href: "/products",
    icon: <Inventory2OutlinedIcon />,
    color: "#9333EA",
    bg: "#F5F0FF",
  },
  {
    title: "Create New Lead",
    description: "Add and track potential customers.",
    href: "/leads",
    icon: <PersonSearchOutlinedIcon />,
    color: "#D97706",
    bg: "#FFFBEB",
  },
];

const modules = [
  {
    title: "Customers",
    description: "Manage customer profiles and information.",
    href: "/customers",
    icon: <PeopleAltOutlinedIcon />,
    color: "#2563EB",
    bg: "#EFF6FF",
  },
  {
    title: "Leads & Opportunities",
    description: "Track potential customers and opportunities.",
    href: "/leads",
    icon: <PersonSearchOutlinedIcon />,
    color: "#9333EA",
    bg: "#F5F0FF",
  },
  {
    title: "Sales Orders",
    description: "View and manage customer orders.",
    href: "/orders",
    icon: <ReceiptLongOutlinedIcon />,
    color: "#08916B",
    bg: "#ECFDF5",
  },
  {
    title: "Products",
    description: "Manage your product catalogue.",
    href: "/products",
    icon: <Inventory2OutlinedIcon />,
    color: "#D97706",
    bg: "#FFFBEB",
  },
  {
    title: "Inventory",
    description: "Manage stock and inventory records.",
    href: "/inventory",
    icon: <WarehouseOutlinedIcon />,
    color: "#0D9488",
    bg: "#F0FDFA",
  },
  {
    title: "Suppliers",
    description: "Manage supplier information.",
    href: "/suppliers",
    icon: <LocalShippingOutlinedIcon />,
    color: "#DB2777",
    bg: "#FDF2F8",
  },
  {
    title: "Warehouses",
    description: "Manage warehouse locations.",
    href: "/warehouses",
    icon: <WarehouseOutlinedIcon />,
    color: "#4F46E5",
    bg: "#EEF2FF",
  },
  {
    title: "Purchase Orders",
    description: "Manage orders placed with suppliers.",
    href: "/purchase-orders",
    icon: <AddShoppingCartIcon />,
    color: "#C2410C",
    bg: "#FFF7ED",
  },
  {
    title: "User Management",
    description: "Manage system users and access.",
    href: "/users",
    icon: <GroupsOutlinedIcon />,
    color: "#475569",
    bg: "#F1F5F9",
  },
];

export default function DashboardPage() {
  return (
    <Box sx={{ p: { xs: 2, md: 3 }, maxWidth: 1600, mx: "auto" }}>

      {/* Welcome Banner */}
      <Box
        sx={{
          p: { xs: 3, md: 4 },
          mb: 4,
          borderRadius: 4,
          color: "#FFFFFF",
          background:
            "linear-gradient(120deg, #172554 0%, #1D4ED8 60%, #2563EB 100%)",
          position: "relative",
          overflow: "hidden",
        }}
      >
        <Box
          sx={{
            position: "absolute",
            width: 240,
            height: 240,
            borderRadius: "50%",
            bgcolor: "rgba(255,255,255,0.07)",
            right: -55,
            top: -100,
          }}
        />

        <Stack
          direction={{ xs: "column", md: "row" }}
          justifyContent="space-between"
          alignItems={{ xs: "flex-start", md: "center" }}
          spacing={3}
          sx={{ position: "relative", zIndex: 1 }}
        >
          <Box>
            <Chip
              icon={<DashboardCustomizeOutlinedIcon />}
              label="YOUR BUSINESS WORKSPACE"
              size="small"
              sx={{
                mb: 2,
                bgcolor: "rgba(255,255,255,0.15)",
                color: "#FFFFFF",
                "& .MuiChip-icon": { color: "#FFFFFF" },
                fontWeight: 600,
                letterSpacing: 0.5,
              }}
            />

            <Typography
              variant="h4"
              fontWeight={800}
              sx={{ mb: 1, fontSize: { xs: 27, md: 34 } }}
            >
              Welcome to CRM-IMS
            </Typography>

            <Typography
              sx={{
                color: "rgba(255,255,255,0.82)",
                maxWidth: 620,
                lineHeight: 1.8,
              }}
            >
              Your central workspace to manage customers, sales,
              products, inventory, and everyday business operations.
            </Typography>
          </Box>

          <Box
            sx={{
              width: 100,
              height: 100,
              borderRadius: 4,
              bgcolor: "rgba(255,255,255,0.13)",
              display: { xs: "none", md: "flex" },
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <DashboardCustomizeOutlinedIcon
              sx={{ fontSize: 55, color: "#FFFFFF" }}
            />
          </Box>
        </Stack>
      </Box>

      {/* Quick Actions */}
      <Box sx={{ mb: 5 }}>
        <Stack
          direction="row"
          justifyContent="space-between"
          alignItems="center"
          sx={{ mb: 2.5 }}
        >
          <Box>
            <Typography variant="h5" fontWeight={800}>
              Quick Actions
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
              Get started with your everyday tasks.
            </Typography>
          </Box>

          <Chip label="4 SHORTCUTS" variant="outlined" size="small" />
        </Stack>

        <Grid container spacing={2.5}>
          {quickActions.map((action) => (
            <Grid item xs={12} sm={6} lg={3} key={action.title}>
              <Card
                variant="outlined"
                sx={{
                  height: "100%",
                  borderRadius: 3,
                  borderColor: "#E2E8F0",
                  transition: "all 0.25s ease",
                  "&:hover": {
                    transform: "translateY(-5px)",
                    boxShadow: "0 12px 28px rgba(15,23,42,0.09)",
                    borderColor: action.color,
                  },
                }}
              >
                <CardContent sx={{ p: 2.5 }}>
                  <Box
                    sx={{
                      width: 50,
                      height: 50,
                      borderRadius: 2.5,
                      bgcolor: action.bg,
                      color: action.color,
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      mb: 2,
                    }}
                  >
                    {action.icon}
                  </Box>

                  <Typography fontWeight={750} sx={{ mb: 0.8 }}>
                    {action.title}
                  </Typography>

                  <Typography
                    variant="body2"
                    color="text.secondary"
                    sx={{ minHeight: 42, lineHeight: 1.6, mb: 2 }}
                  >
                    {action.description}
                  </Typography>

                  <Button
                    component={Link}
                    href={action.href}
                    variant="contained"
                    size="small"
                    endIcon={<ArrowForwardRoundedIcon />}
                    sx={{
                      bgcolor: action.color,
                      textTransform: "none",
                      borderRadius: 2,
                      px: 2,
                      boxShadow: "none",
                      "&:hover": {
                        bgcolor: action.color,
                        filter: "brightness(0.9)",
                        boxShadow: "none",
                      },
                    }}
                  >
                    Get Started
                  </Button>
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>
      </Box>

      {/* Business Modules */}
      <Box sx={{ mb: 3 }}>
        <Stack
          direction="row"
          justifyContent="space-between"
          alignItems="center"
          sx={{ mb: 1 }}
        >
          <Typography variant="h5" fontWeight={800}>
            Business Modules
          </Typography>

          <Chip label="9 MODULES" variant="outlined" size="small" />
        </Stack>

        <Typography variant="body2" color="text.secondary" sx={{ mb: 2.5 }}>
          Access and manage every important area of your business.
        </Typography>

        <Grid container spacing={2}>
          {modules.map((module) => (
            <Grid item xs={12} sm={6} md={4} key={module.title}>
              <Card
                component={Link}
                href={module.href}
                variant="outlined"
                sx={{
                  height: "100%",
                  textDecoration: "none",
                  color: "inherit",
                  borderRadius: 3,
                  borderColor: "#E2E8F0",
                  transition: "all 0.25s ease",
                  "&:hover": {
                    transform: "translateY(-4px)",
                    borderColor: module.color,
                    boxShadow: "0 10px 24px rgba(15,23,42,0.07)",
                  },
                }}
              >
                <CardContent sx={{ p: 2.5 }}>
                  <Stack
                    direction="row"
                    spacing={2}
                    alignItems="center"
                  >
                    <Box
                      sx={{
                        width: 48,
                        height: 48,
                        flexShrink: 0,
                        borderRadius: 2.5,
                        bgcolor: module.bg,
                        color: module.color,
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                      }}
                    >
                      {module.icon}
                    </Box>

                    <Box sx={{ flex: 1, minWidth: 0 }}>
                      <Typography fontWeight={750} sx={{ mb: 0.5 }}>
                        {module.title}
                      </Typography>

                      <Typography
                        variant="body2"
                        color="text.secondary"
                        sx={{ lineHeight: 1.5 }}
                      >
                        {module.description}
                      </Typography>
                    </Box>

                    <ArrowForwardRoundedIcon
                      sx={{ color: "text.secondary", fontSize: 20 }}
                    />
                  </Stack>
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>
      </Box>
    </Box>
  );
}
