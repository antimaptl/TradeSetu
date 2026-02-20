import PropTypes from "prop-types";
import React, { useState, useEffect } from "react";
import { Container, Row, Col, Card, CardBody, Badge, Progress, Table } from "reactstrap";
import { Link } from "react-router-dom";

//Import Breadcrumb
import Breadcrumbs from "../../components/Common/Breadcrumb";

//i18n
import { withTranslation } from "react-i18next";

const Dashboard = props => {

  //meta title
  document.title = "Dashboard | TradeSetu";

  // Get user info from localStorage
  const authUser = JSON.parse(localStorage.getItem("authUser") || "{}");
  const userName = authUser.fullname || authUser.name || "User";

  // Current date and time
  const [currentTime, setCurrentTime] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  // Statistics data
  const statsData = [
    {
      id: 1,
      title: "Total Contracts",
      value: "156",
      icon: "mdi mdi-file-document-outline",
      iconBg: "primary",
      trend: "+12%",
      trendIcon: "mdi mdi-trending-up",
      trendColor: "success",
      description: "From last month"
    },
    {
      id: 2,
      title: "Active Parties",
      value: "89",
      icon: "mdi mdi-account-group-outline",
      iconBg: "success",
      trend: "+8%",
      trendIcon: "mdi mdi-trending-up",
      trendColor: "success",
      description: "From last month"
    },
    {
      id: 3,
      title: "Pending Invoices",
      value: "24",
      icon: "mdi mdi-file-clock-outline",
      iconBg: "warning",
      trend: "-5%",
      trendIcon: "mdi mdi-trending-down",
      trendColor: "danger",
      description: "From last week"
    },
    {
      id: 4,
      title: "Total Revenue",
      value: "₹45.8L",
      icon: "mdi mdi-currency-inr",
      iconBg: "info",
      trend: "+18%",
      trendIcon: "mdi mdi-trending-up",
      trendColor: "success",
      description: "From last month"
    },
  ];

  const quickActions = [
    {
      id: 1,
      title: "Create Contract",
      description: "Generate new contract",
      icon: "mdi mdi-file-document-plus-outline",
      iconBg: "primary",
      link: "/create-new-contract",
    },
    {
      id: 2,
      title: "Add Party",
      description: "Register new party",
      icon: "mdi mdi-account-plus-outline",
      iconBg: "success",
      link: "/add-party",
    },
    {
      id: 3,
      title: "Send Invoice",
      description: "Create new invoice",
      icon: "mdi mdi-receipt-text-send-outline",
      iconBg: "info",
      link: "/send-new-invoice",
    },
    {
      id: 4,
      title: "Add Commodity",
      description: "Manage commodities",
      icon: "mdi mdi-package-variant",
      iconBg: "warning",
      link: "/add-commodity",
    },
    {
      id: 5,
      title: "Loading Entry",
      description: "Record consignment",
      icon: "mdi mdi-truck-delivery-outline",
      iconBg: "danger",
      link: "/loading-unloading",
    },
    {
      id: 6,
      title: "Quality & Rebate",
      description: "Manage schedules",
      icon: "mdi mdi-clipboard-check-outline",
      iconBg: "success",
      link: "/quality-rebate/add",
    },
  ];

  // Recent contracts data
  const recentContracts = [
    { id: "CT-2024-001", party: "ABC Traders", commodity: "Wheat", status: "Active", amount: "₹2.5L" },
    { id: "CT-2024-002", party: "XYZ Corporation", commodity: "Rice", status: "Pending", amount: "₹3.2L" },
    { id: "CT-2024-003", party: "Global Exports", commodity: "Barley", status: "Active", amount: "₹1.8L" },
    { id: "CT-2024-004", party: "National Traders", commodity: "Corn", status: "Completed", amount: "₹4.1L" },
  ];

  // Pending actions
  const pendingActions = [
    { id: 1, action: "Approve pending party requests", count: 3, color: "warning", icon: "mdi mdi-account-clock" },
    { id: 2, action: "Review pending invoices", count: 5, color: "info", icon: "mdi mdi-file-clock" },
    { id: 3, action: "Update quality schedules", count: 2, color: "success", icon: "mdi mdi-clipboard-check" },
    { id: 4, action: "Complete loading entries", count: 4, color: "primary", icon: "mdi mdi-truck-check" },
  ];

  // Commodity performance
  const commodityPerformance = [
    { name: "Wheat", progress: 85, color: "success", volume: "1250 MT" },
    { name: "Rice", progress: 72, color: "info", volume: "980 MT" },
    { name: "Barley", progress: 65, color: "warning", volume: "750 MT" },
    { name: "Corn", progress: 58, color: "primary", volume: "620 MT" },
  ];

  return (
    <React.Fragment>
      <div className="page-content">
        <Container fluid>
          {/* Render Breadcrumb */}
          <Breadcrumbs title={props.t("Dashboards")} breadcrumbItem={props.t("Dashboard")} />

          {/* Welcome Section with Date/Time */}
          <Row>
            <Col lg={12}>
              <Card className="bg-primary bg-gradient border-0 mb-4 shadow-lg">
                <CardBody className="p-4">
                  <Row className="align-items-center">
                    <Col md={8}>
                      <div className="d-flex align-items-center mb-2">
                        <div className="avatar-md bg-white bg-opacity-25 rounded-circle d-flex align-items-center justify-content-center me-3">
                          <i className="mdi mdi-account-circle text-white font-size-24"></i>
                        </div>
                        <div>
                          <h3 className="text-white mb-1">Welcome back, {userName}! 👋</h3>
                          <p className="text-white-50 mb-0 font-size-14">
                            <i className="mdi mdi-map-marker me-1"></i>
                            Manage your trade operations from one place
                          </p>
                        </div>
                      </div>
                    </Col>
                    <Col md={4} className="text-md-end">
                      <div className="text-white">
                        <div className="font-size-24 fw-semibold">
                          {currentTime.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}
                        </div>
                        <div className="font-size-13 text-white-50">
                          {currentTime.toLocaleDateString('en-IN', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
                        </div>
                      </div>
                    </Col>
                  </Row>
                </CardBody>
              </Card>
            </Col>
          </Row>

          {/* Statistics Cards */}
          <Row>
            {statsData.map((stat) => (
              <Col lg={3} md={6} key={stat.id}>
                <Card className="border-0 shadow-sm mb-4">
                  <CardBody>
                    <div className="d-flex align-items-center">
                      <div className={`avatar-sm bg-soft-${stat.iconBg} rounded-circle d-flex align-items-center justify-content-center me-3`}>
                        <i className={`${stat.icon} text-${stat.iconBg} font-size-20`}></i>
                      </div>
                      <div className="flex-grow-1">
                        <p className="text-muted mb-1 font-size-13">{stat.title}</p>
                        <h4 className="mb-0 fw-semibold">{stat.value}</h4>
                      </div>
                    </div>
                    <div className="mt-3 pt-2 border-top">
                      <div className="d-flex align-items-center">
                        <div className="flex-grow-1">
                          <span className={`badge bg-soft-${stat.trendColor} text-${stat.trendColor} font-size-12`}>
                            <i className={`${stat.trendIcon} font-size-12 me-1`}></i>
                            {stat.trend}
                          </span>
                          <span className="text-muted ms-2 font-size-12">{stat.description}</span>
                        </div>
                      </div>
                    </div>
                  </CardBody>
                </Card>
              </Col>
            ))}
          </Row>

          {/* Pending Actions Alert */}
          <Row>
            <Col lg={12}>
              <Card className="border-0 shadow-sm mb-4 border-start border-4 border-warning">
                <CardBody>
                  <Row>
                    {pendingActions.map((item) => (
                      <Col lg={3} md={6} key={item.id} className="mb-3 mb-lg-0">
                        <div className="d-flex align-items-center">
                          <div className={`avatar-xs bg-soft-${item.color} rounded d-flex align-items-center justify-content-center me-2`}>
                            <i className={`${item.icon} text-${item.color} font-size-16`}></i>
                          </div>
                          <div>
                            <h5 className="mb-0 font-size-15">{item.count}</h5>
                            <p className="text-muted mb-0 font-size-12">{item.action}</p>
                          </div>
                        </div>
                      </Col>
                    ))}
                  </Row>
                </CardBody>
              </Card>
            </Col>
          </Row>

          {/* Quick Actions Section */}
          <Row className="mb-3">
            <Col lg={12}>
              <div className="d-flex align-items-center mb-3">
                <div className="avatar-xs bg-soft-primary rounded me-2">
                  <i className="mdi mdi-lightning-bolt text-primary font-size-18"></i>
                </div>
                <h5 className="mb-0 fw-semibold">Quick Actions</h5>
              </div>
            </Col>
          </Row>

          {/* Quick Action Cards */}
          <Row>
            {quickActions.map((action) => (
              <Col lg={4} md={6} key={action.id}>
                <Link to={action.link} className="text-decoration-none">
                  <Card 
                    className="border-0 shadow-sm mb-3 card-hover"
                    style={{ 
                      transition: "all 0.3s ease",
                      cursor: "pointer"
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.transform = "translateY(-5px)";
                      e.currentTarget.style.boxShadow = "0 8px 16px rgba(0, 0, 0, 0.1)";
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.transform = "translateY(0)";
                      e.currentTarget.style.boxShadow = "";
                    }}
                  >
                    <CardBody className="p-3">
                      <div className="d-flex align-items-center">
                        <div className={`avatar-md bg-soft-${action.iconBg} rounded d-flex align-items-center justify-content-center me-3`}>
                          <i className={`${action.icon} text-${action.iconBg} font-size-24`}></i>
                        </div>
                        <div className="flex-grow-1">
                          <h5 className="font-size-15 mb-1 text-dark">{action.title}</h5>
                          <p className="text-muted mb-0 font-size-13">{action.description}</p>
                        </div>
                        <div>
                          <i className="mdi mdi-chevron-right text-muted font-size-20"></i>
                        </div>
                      </div>
                    </CardBody>
                  </Card>
                </Link>
              </Col>
            ))}
          </Row>

          {/* Analytics Section */}
          <Row className="mt-4">
            <Col lg={8}>
              {/* Recent Contracts */}
              <Card className="border-0 shadow-sm mb-4">
                <CardBody>
                  <div className="d-flex align-items-center justify-content-between mb-3">
                    <div className="d-flex align-items-center">
                      <div className="avatar-xs bg-soft-info rounded me-2">
                        <i className="mdi mdi-file-document-multiple text-info font-size-18"></i>
                      </div>
                      <h5 className="mb-0 fw-semibold">Recent Contracts</h5>
                    </div>
                    <Link to="/all-contracts" className="btn btn-sm btn-soft-primary">
                      View All <i className="mdi mdi-arrow-right ms-1"></i>
                    </Link>
                  </div>
                  <div className="table-responsive">
                    <Table className="table table-hover table-nowrap align-middle mb-0">
                      <thead className="table-light">
                        <tr>
                          <th>Contract ID</th>
                          <th>Party</th>
                          <th>Commodity</th>
                          <th>Amount</th>
                          <th>Status</th>
                        </tr>
                      </thead>
                      <tbody>
                        {recentContracts.map((contract, index) => (
                          <tr key={index}>
                            <td>
                              <span className="fw-medium">{contract.id}</span>
                            </td>
                            <td>{contract.party}</td>
                            <td>
                              <i className="mdi mdi-package-variant text-warning me-1"></i>
                              {contract.commodity}
                            </td>
                            <td>
                              <span className="fw-semibold text-success">{contract.amount}</span>
                            </td>
                            <td>
                              <Badge 
                                color={
                                  contract.status === 'Active' ? 'success' :
                                  contract.status === 'Pending' ? 'warning' : 'info'
                                }
                                className="font-size-11"
                              >
                                {contract.status}
                              </Badge>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </Table>
                  </div>
                </CardBody>
              </Card>
            </Col>

            <Col lg={4}>
              {/* Commodity Performance */}
              <Card className="border-0 shadow-sm mb-4">
                <CardBody>
                  <div className="d-flex align-items-center mb-3">
                    <div className="avatar-xs bg-soft-success rounded me-2">
                      <i className="mdi mdi-chart-line text-success font-size-18"></i>
                    </div>
                    <h5 className="mb-0 fw-semibold">Top Commodities</h5>
                  </div>
                  <div>
                    {commodityPerformance.map((commodity, index) => (
                      <div key={index} className="mb-3">
                        <div className="d-flex align-items-center justify-content-between mb-2">
                          <div className="d-flex align-items-center">
                            <i className={`mdi mdi-package-variant text-${commodity.color} me-2 font-size-16`}></i>
                            <span className="fw-medium font-size-13">{commodity.name}</span>
                          </div>
                          <span className="text-muted font-size-12">{commodity.volume}</span>
                        </div>
                        <Progress 
                          value={commodity.progress} 
                          color={commodity.color} 
                          className="progress-sm"
                        />
                      </div>
                    ))}
                  </div>
                  <div className="text-center mt-3">
                    <Link to="/all-commodities" className="btn btn-sm btn-soft-success">
                      View All Commodities <i className="mdi mdi-arrow-right ms-1"></i>
                    </Link>
                  </div>
                </CardBody>
              </Card>
            </Col>
          </Row>

          {/* System Links */}
          <Row className="mt-4">
            <Col lg={12}>
              <Card className="border-0 shadow-sm bg-light">
                <CardBody>
                  <Row className="text-center">
                    <Col md={3} xs={6} className="mb-3 mb-md-0">
                      <Link to="/all-parties" className="text-decoration-none">
                        <i className="mdi mdi-account-group text-primary font-size-24 d-block mb-2"></i>
                        <span className="text-dark font-size-13 fw-medium">All Parties</span>
                      </Link>
                    </Col>
                    <Col md={3} xs={6} className="mb-3 mb-md-0">
                      <Link to="/all-commodities" className="text-decoration-none">
                        <i className="mdi mdi-package-variant-closed text-success font-size-24 d-block mb-2"></i>
                        <span className="text-dark font-size-13 fw-medium">All Commodities</span>
                      </Link>
                    </Col>
                    <Col md={3} xs={6}>
                      <Link to="/all-entities" className="text-decoration-none">
                        <i className="mdi mdi-office-building text-info font-size-24 d-block mb-2"></i>
                        <span className="text-dark font-size-13 fw-medium">All Entities</span>
                      </Link>
                    </Col>
                    <Col md={3} xs={6}>
                      <Link to="/all-users" className="text-decoration-none">
                        <i className="mdi mdi-account-multiple text-warning font-size-24 d-block mb-2"></i>
                        <span className="text-dark font-size-13 fw-medium">All Users</span>
                      </Link>
                    </Col>
                  </Row>
                </CardBody>
              </Card>
            </Col>
          </Row>
        </Container>
      </div>
    </React.Fragment>
  );
};

Dashboard.propTypes = {
  t: PropTypes.any,
  chartsData: PropTypes.any,
  onGetChartsData: PropTypes.func,
};

export default withTranslation()(Dashboard);
