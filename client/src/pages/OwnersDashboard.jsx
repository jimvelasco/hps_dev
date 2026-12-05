import React, { useEffect, useState } from "react";
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faPlus } from '@fortawesome/free-solid-svg-icons';
import { useParams, useNavigate, useLocation } from "react-router-dom";
import { useHoa } from "../context/HoaContext";
import { useLoggedInUser } from "../hooks/useLoggedInUser";
import DashboardNavbar from "../components/DashboardNavbar";
import HoaInformation from "../components/HoaInformation";
import { getAWSResource } from "../utils/awsHelper";
import axios from "../services/api";

export default function OwnersDashboard() {
  const { hoaId } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const { hoa, loading, error, fetchHoaById } = useHoa();
  const { user: loggedInUser, loading: userLoading, clearLoggedInUser } = useLoggedInUser();

  useEffect(() => {
    if (hoaId && hoa?.hoaid !== hoaId) fetchHoaById(hoaId);
  }, [hoaId, hoa?.hoaid, fetchHoaById]);
  const role = loggedInUser ? loggedInUser.role : null;
  const [stripeStatus, setStripeStatus] = useState({ onboardingComplete: false });
  const [stripeLoading, setStripeLoading] = useState(false);
  const [stripeSuccess, setStripeSuccess] = useState(null);
  const [stripeErrorMsg, setStripeErrorMsg] = useState(null);

  let tlink = "ownervehicles";
  if (role === "admin") {
    tlink = "ownervehicles";
  }

  // all the following needs to be in for stripe ability


  // useEffect(() => {
  //   if (role === "admin" && hoa) {
  //     checkStripeStatus();
  //   }
  // }, [role, hoa]);

  // useEffect(() => {
  //   const params = new URLSearchParams(location.search);
  //   if (params.get("stripe_onboarding") === "success") {
  //     setStripeSuccess("Stripe onboarding completed successfully!");
  //     checkStripeStatus();
  //   } else if (params.get("stripe_onboarding") === "refresh") {
  //     setStripeErrorMsg("Stripe onboarding was interrupted. Please try again.");
  //   }
  // }, [location]);

  // const checkStripeStatus = async () => {
  //   try {
  //     const response = await axios.get(`/hoas/${hoaId}/stripe-status`);
  //     setStripeStatus(response.data);
  //   } catch (err) {
  //     console.error("Error checking Stripe status:", err);
  //   }
  // };

  // const handleConnectStripe = async () => {
  //   setStripeLoading(true);
  //   setStripeErrorMsg(null);
  //   try {
  //     const response = await axios.post(`/hoas/${hoaId}/stripe-connect`);
  //     if (response.data.url) {
  //       window.location.href = response.data.url;
  //     }
  //   } catch (err) {
  //     setStripeErrorMsg("Failed to initialize Stripe onboarding");
  //     console.error("Stripe connect error:", err);
  //   } finally {
  //     setStripeLoading(false);
  //   }
  // };



  if (error) {
    return <p className="displayerror" role="alert">Failed to load HOA data: {error}</p>;
  }

  if (loading || userLoading || !hoa || hoa.hoaid !== hoaId) {
    // return <p className="ajaxloader" role="status">Loading dashboard...</p>;
    // return <div className ="standardtitlebar320" ><b>Loading Dashboard...</b></div>
      const bimage = 'http://hoaparking.s3.amazonaws.com/steamboat-ski-resort.jpg';
      return (
      <div style={{ marginTop: "0px", minHeight: "100vh", backgroundColor: "white", backgroundImage: `url('${bimage}')`, backgroundSize: "cover", backgroundPosition: "center", backgroundAttachment: "fixed" }}>
        <div className="hoa-loading-screen">
          <div className="standardtitlebar800" style={{ marginTop: "0px" }}>
            <h2>Loading Dashboard...</h2>
          </div>
        </div>
      </div>)
  }

  if (!loggedInUser) {
    return <p className="displayerror" role="alert">Unable to load your account. Please log in again.</p>;
  }

  const handleCreateUserClick = () => {
    //  navigate(`/${hoaId}/user`);
    let qry = `/${hoaId}/user`;
    navigate(qry, {
      state: {
        numonunit: loggedInUser.unitnumber,
        homeownersid: hoaId,
        which: 'ownersdashboard',
        lastname: loggedInUser.last_name
      }
    });
    // let obj =
    // {
    //   numonunit: loggedInUser.unitnumber,
    //   homeownersid: hoaId,
    //   which: 'nonadmin'
    // }
    // console.log('obj is', obj);
  };

  const handleReportClick = () => {
    navigate(`/${hoaId}/reports`);
  };

  const handleLogout = () => {
    clearLoggedInUser();
    navigate(`/${hoaId}`);
  };

  const handleOnsiteClick = () => {
    navigate(`/${hoaId}/onsite`);
  };

  const handleVehiclesClick = () => {
    // console.log('handleVehiclesClick role is:',role);
    navigate(`/${hoaId}/${tlink}/${role}`);
  };

  // const handleViolationsClick = () => {
  //   navigate(`/${hoaId}/violations`);
  // };

  const handleUsersClick = () => {
    navigate(`/${hoaId}/users`);
  };

  const handleShowUsersClick = () => {
    if (loggedInUser?.unitnumber) {
      navigate(`/${hoaId}/users-for-unit/${encodeURIComponent(loggedInUser.unitnumber)}`);
    }
  };

  const handleNotificationsClick = () => {
    navigate(`/${hoaId}/notifications`);
  };

  const handleProfileClick = () => {
    navigate(`/${hoaId}/profile`);
  };

  const handleUnitClick = () => {
    let qry = `/${hoaId}/unitdetailsnav`;
    navigate(qry, {
      state: {
        numonunit: loggedInUser.unitnumber,
        homeownersid: hoaId,
        which: 'nonadmin'
      }
    });

    //  navigate(`/${hoaId}/unitdetailsnav`);


  };

  let navButtons = [
    {
      label: "Vehicles",
      onClick: handleVehiclesClick,
      color: "#2196f3",
      hoverColor: "#1976d2",
      which: "standard"
    }
      ];

    // if (loggedInUser.role != "admin") { 
    //   label: "Onsite",
    //   onClick: handleOnsiteClick,
    //   //  color: "#2196f3",
    //   //  hoverColor: "#1976d2",
    //   which: "standard"
    // },

    if (loggedInUser.role === "admin" || hoa.config_params?.onsite_button === 1) {
    navButtons.push({
      label: "Onsite",
      onClick: handleOnsiteClick,
      color: "#2196f3",
      hoverColor: "#1976d2",
      which: "standard"
    });
  }

  if (loggedInUser.role !== "admin") {
    navButtons.push({
      label: "Profile",
      onClick: handleProfileClick,
      color: "#2196f3",
      hoverColor: "#1976d2",
      which: "standard"
    });

    let disablebutton = false;
    if (loggedInUser.role === "tenant" ) {
      disablebutton = true;
    }


    navButtons.push({
      label: "Unit",
      onClick: handleUnitClick,
      which: "standard",
      disabled: disablebutton
    })
  }


  //  navButtons.push({
  //   label: "Unit",
  //   onClick: handleReportClick,
  //   which: "standard"
  // },


 if (loggedInUser.role === "admin" ||  hoa.config_params?.report_button === 1 ) {
  navButtons.push({
    label: "Reports",
    onClick: handleReportClick,
    which: "standard"
  })
}

  navButtons.push({
    label: "Logout",
    onClick: handleLogout,
    which: "logout"
  }
  )



  if (loggedInUser.role == "admin") {
    navButtons.unshift({
      label: "Users",
      onClick: handleUsersClick,
      which: "standard"
    });
    navButtons.unshift({
      label: "Admin",
      onClick: () => navigate(`/${hoaId}/admin`),
      which: "standard"
    });

  }

  let backgroundImage = '';
  if (hoa) {
    backgroundImage = getAWSResource(hoa, 'BI');
  }

  let ttitle = "Administrator";
  if (hoa) {
    if (loggedInUser.role == "owner") {
      ttitle = "Owner";
    } else if (loggedInUser.role == "renter") {
      ttitle = "Renter";
    } else if (loggedInUser.role == "tenant") {
      ttitle = "Tenant";
    } else if (loggedInUser.role == "rentalmanager") {
      ttitle = "Rental Manager";
    }
    //  console.log('OwnersDashboard hoa:', hoa);
  }
  // console.log("OwnersDashboard render loggedInUser", loggedInUser); ownerTypes.includes(v.carownertype)

  const ownerTypes = ['owner', 'tenant', 'rentalmanager'];

  return (
    <div style={{ marginTop: "0px", minHeight: "100vh", backgroundColor: "#f5f5f5", backgroundImage: `url('${backgroundImage}')`, backgroundSize: "cover", backgroundPosition: "center", backgroundAttachment: "fixed" }}>
      <DashboardNavbar title={`${ttitle} Dashboard`} title2={hoa?.name} buttons={navButtons} />


      <div className="page-content">

        {(role !== "admin" && role !== "tenant" && role !== "rentalmanager") && (
          <div className="standardtitlebar320">
            <div className="button-grid2" >
              <button className="btns btn-primary" style={{maxWidth:"120px"}}
                onClick={handleCreateUserClick}
               
              >
                <FontAwesomeIcon
                  icon={faPlus}
                />  Add User
              </button>
              {ownerTypes.includes(role) && (
                <button className="btns btn-primary" style={{maxWidth:"120px"}}
                  onClick={handleShowUsersClick}
                 
                >
                  Show Users
                </button>
              )}
            </div>
       
          </div>

        )}

        {(role === 'tenant' || role === 'rentalmanager' || role ==='admin') && (
          <div className ="standardtitlebar320" ><b>{ttitle} Dashboard</b></div>
        )}



        <HoaInformation hoa={hoa} />



        {stripeErrorMsg && (
          <div className="editable-table-error" style={{ maxWidth: "320px", margin: "10px auto" }}>
            {stripeErrorMsg}
          </div>
        )}

        {stripeSuccess && (
          <div className="editable-table-success" style={{ maxWidth: "320px", margin: "10px auto" }}>
            {stripeSuccess}
          </div>
        )}

        {/* {role === "xx_admin" && (
          <section className="standardsection-wide" style={{ justifyItems: "center", alignItems: "center", display: "flex", flexDirection: "column", maxWidth: "320px", margin: "20px auto" }}>
            <h3 style={{ color: "#1976d2", marginTop: 0 }}>Stripe Payouts</h3>
            <p style={{ fontSize: "14px", marginBottom: "15px" }}>
              To receive payments, you must connect your Stripe account.
              HOA Parking Solutions takes a small fee from each transaction and deposits the rest directly into your account.
            </p>

            {stripeStatus.onboardingComplete ? (
              <div style={{ padding: "15px", backgroundColor: "#e8f5e9", borderRadius: "4px", border: "1px solid #c8e6c9", display: "flex", alignItems: "center", gap: "10px" }}>
                <span style={{ color: "#2e7d32", fontSize: "20px" }}>✅</span>
                <div>
                  <strong style={{ color: "#2e7d32" }}>Stripe Connected & Ready</strong>
                  <div style={{ fontSize: "12px", color: "#4caf50" }}>
                    Payments and transfers are active.
                  </div>
                </div>
              </div>
            ) : stripeStatus.details_submitted ? (
              <div style={{ padding: "15px", backgroundColor: "#fff3e0", borderRadius: "4px", border: "1px solid #ffe0b2" }}>
                <div style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "10px" }}>
                  <span style={{ color: "#ef6c00", fontSize: "20px" }}>⏳</span>
                  <strong style={{ color: "#ef6c00" }}>Pending Verification</strong>
                </div>
                <p style={{ fontSize: "13px", margin: "0 0 10px 0" }}>
                  Your details have been submitted, but Stripe is still verifying your account for transfers.
                  This usually takes a few minutes but can take up to 24 hours.
                </p>
                <button
                  onClick={handleConnectStripe}
                  disabled={stripeLoading}
                  className="btn btn-default"
                  style={{ width: "auto", fontSize: "12px" }}
                >
                  {stripeLoading ? "Checking..." : "Check Status on Stripe"}
                </button>
              </div>
            ) : (
              <button
                onClick={handleConnectStripe}
                disabled={stripeLoading}
                className="btn btn-primary"
                style={{ width: "auto" }}
              >
                {stripeLoading ? "Connecting..." : "Connect Stripe Express"}
              </button>
            )}
          </section>
        )} */}
      </div>
    </div>
  );
}
