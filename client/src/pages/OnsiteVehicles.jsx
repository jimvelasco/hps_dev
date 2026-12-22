import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import axios from "../services/api";
import { useHoa } from "../context/HoaContext";
import { useError } from "../context/ErrorContext";
import { useLoggedInUser } from "../hooks/useLoggedInUser";

import DashboardNavbar from "../components/DashboardNavbar";
import { getVehicleActiveStatusBoolean, getVehicleIsActiveTodayBoolean, formatPhoneNumber, utcDateOnly } from "../utils/vehicleHelpers";
import TableButton from "../components/TableButton";
import ViolationsAccordion from "../components/ViolationsAccordion";
import { getAWSResource } from "../utils/awsHelper";
import VehiclesTableOnsite from "../components/VehiclesTableOnsite";


import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faXmark, faHouse } from '@fortawesome/free-solid-svg-icons';

export default function OnsiteVehicles() {
  const { hoaId } = useParams();
  const navigate = useNavigate();
  const { hoa, loading, error, fetchHoaById } = useHoa();
  const { user: loggedInUser, loading: userLoading, clearLoggedInUser } = useLoggedInUser();
  const { setAppError } = useError();
  const [vehicles, setVehicles] = useState([]);
  const [ownerVehicles, setOwnerVehicles] = useState([]);
  const [plateSearch, setPlateSearch] = useState("");
  const isIPhone = /iPhone/i.test(navigator.userAgent);
  const [vehiclesLoading, setVehiclesLoading] = useState(true);
  const [vehiclesError, setVehiclesError] = useState(null);
  const [isPlateVisible, setIsPlateVisible] = useState(true);
  const [isGridVisible, setIsGridVisible] = useState(false);
  const [sortColumn, setSortColumn] = useState("plate");
  const [sortDirection, setSortDirection] = useState("asc");

  const [showCards, setShowCards] = useState(true);
  const [showTable, setShowTable] = useState(false);
  const [showOwnerVehicles, setShowOwnerVehicles] = useState(false);
  // const role = loggedInUser ? loggedInUser.role : null;

  // useEffect(() => {
  //   if (hoaId) {
  //     const fetchOnsiteVehicles = async () => {
  //       try {
  //         setVehiclesLoading(true);
  //         const response = await axios.get(`/vehicles/${hoaId}`);
  //         let newary = [];
  //         response.data.forEach(element => {
  //           if (getVehicleActiveStatusBoolean(element)) {
  //             newary.push(element);
  //           }
  //         });
  //         const sorted = [...newary].sort((a, b) => {
  //           let valueA, valueB;
  //           valueA = (a.plate || "").toLowerCase();
  //           valueB = (b.plate || "").toLowerCase();
  //           return valueA.localeCompare(valueB);
  //         });
  //         setVehicles(sorted);
  //         setVehiclesError(null);
  //       } catch (err) {
  //         setVehiclesError(err.message || "Failed to load vehicles");
  //         console.error("Error fetching vehicles:", err);
  //       } finally {
  //         setVehiclesLoading(false);
  //       }
  //     };
  //     fetchOnsiteVehicles();
  //   }
  // }, [hoaId]);


  useEffect(() => {
    if (hoaId) {
      const fetchOnsiteVehicles = async () => {
        try {
          setVehiclesLoading(true);
          const response = await axios.get(`/vehicles/onsiteonly/${hoaId}`);
          let newary = [];
       //   console.log('onsite vehicles',response.data);
          response.data.forEach(element => {
            //  if (getVehicleActiveStatusBoolean(element)) {
            newary.push(element);
            //  }
          });
          const sorted = [...newary].sort((a, b) => {
            let valueA, valueB;
            valueA = (a.plate || "").toLowerCase();
            valueB = (b.plate || "").toLowerCase();
            return valueA.localeCompare(valueB);
          });
          setVehicles(sorted);
          setVehiclesError(null);
        } catch (err) {
          setVehiclesError(err.message || "Failed to load vehicles");
          console.error("Error fetching vehicles:", err);
        } finally {
          setVehiclesLoading(false);
        }
      };
      fetchOnsiteVehicles();
    }
  }, [hoaId]);

  useEffect(() => {
    if (hoaId) {
      const fetchOwnerVehicles = async () => {
        try {
          setVehiclesLoading(true);
          const response = await axios.get(`/vehicles/adminvehicles/${hoaId}`);
          let newary = [];
       //   console.log('onsite vehicles',response.data);
          response.data.forEach(element => {
            //  if (getVehicleActiveStatusBoolean(element)) {
            newary.push(element);
            //  }
          });
          const sorted = [...newary].sort((a, b) => {
            let valueA, valueB;
            valueA = (a.plate || "").toLowerCase();
            valueB = (b.plate || "").toLowerCase();
            return valueA.localeCompare(valueB);
          });
          setOwnerVehicles(sorted);
          setVehiclesError(null);
        } catch (err) {
          setVehiclesError(err.message || "Failed to load vehicles");
          console.error("Error fetching vehicles:", err);
        } finally {
          setVehiclesLoading(false);
        }
      };
      fetchOwnerVehicles();
    }
  }, [hoaId]);


  const plateQuery = plateSearch.trim().toLowerCase();
  const filteredVehicles = vehicles.filter(vehicle =>
    (vehicle.plate || "").toLowerCase().includes(plateQuery)
  );
   const filteredOwnerVehicles = ownerVehicles.filter(vehicle =>
    (vehicle.plate || "").toLowerCase().includes(plateQuery)
  );

  const handleSort = (column) => {
    let newDirection = "asc";
    if (sortColumn === column && sortDirection === "asc") {
      newDirection = "desc";
    }
    setSortColumn(column);
    setSortDirection(newDirection);
    const sorted = [...vehicles].sort((a, b) => {
      let valueA, valueB;
      if (column === "plate") {
        valueA = (a.plate || "").toLowerCase();
        valueB = (b.plate || "").toLowerCase();
      } else if (column === "owner") {
        valueA = (a.carowner_lname || "").toLowerCase();
        valueB = (b.carowner_lname || "").toLowerCase();
      } else if (column === "enddate") {
        valueA = (a.enddate || "").toLowerCase();
        valueB = (b.enddate || "").toLowerCase();
      } else if (column === "active") {
        valueA = a.calculatedActiveFlag || "";
        valueB = b.calculatedActiveFlag || "";
      } else if (column === "unit") {
        valueA = (a.unitnumber || "").toLowerCase();
        valueB = (b.unitnumber || "").toLowerCase();
      } 
      if (newDirection === "asc") {
        return String(valueA).localeCompare(String(valueB));
      } else {
        return String(valueB).localeCompare(String(valueA));
      }
    });
    setVehicles(sorted);
  };

  const handleBackToDashboard = () => {
    navigate(`/${hoaId}/dashboard`);
  };


  const handleLogout = () => {
    clearLoggedInUser();
    navigate(`/${hoaId}`);
  };


  // const handleVehiclesClick = () => {
  //   // console.log('handleVehiclesClick role is:',role);
  //    let tlink = "ownervehicles";
  //   navigate(`/${hoaId}/${tlink}/${role}`);
  // };

  const navButtons = [
   
    {
      label: "Dashboard",
      onClick: handleBackToDashboard,
      which: "goback"
    }
  ];

  const navButtonsEnforcer = [
    //  {
    //   label: "Vehicles",
    //   onClick: handleVehiclesClick,
    //   which: "standard"
    // },
    // {
    //   label: "Onsite",
    //   onClick: handleBackToDashboard,
    //   which: "standard"
    // },
    {
      label: "Logout",
      onClick: handleLogout,
      which: "logout"
    }
  ];
  let backgroundImage = '';
  if (hoa) {
    backgroundImage = getAWSResource(hoa, 'BI');
  }

  const renderVehiclePlate = (vehicle) => {
    return (<div className="grid-container-3-plate"
      key={vehicle._id}>
      <div className="full-row" style={{
        fontWeight: "bold", fontSize: "24px", color: "#1976d2",
        borderBottom: "2px solid #1976d2", padding: "5px",
        marginBottom: "10px", overflowX: "hidden",
        border: "0px solid white"
      }}>

        {vehicle.plate} ({vehicle.plate_state.substring(0, 2)})
      </div>

      <div className="full-row"
        style={{ marginBottom: '5px', marginTop: '5px' }}>{vehicle.carowner_lname || "N/A"},
        {vehicle.carowner_fname || "N/A"}</div>


      <div className="grid-item-bold">Make</div>
      <div className="grid-item-bold">Model</div>
      <div className="grid-item-bold">Year</div>

      <div className="grid-item-normal row-with-gap">{vehicle.make || "N/A"}</div>
      <div className="grid-item-normal row-with-gap">{vehicle.model || "N/A"}</div>
      <div className="grid-item-normal row-with-gap">{vehicle.year || "N/A"}</div>

      <div className="grid-item-bold">User</div>
      <div className="grid-item-bold">Checkout</div>
      <div className="grid-item-bold">Unit</div>
      <div className="grid-item-normal"> {vehicle.carownertype === 'dayuseonly' ? 'Day' : vehicle.carownertype || "N/A"} </div>

      {getVehicleIsActiveTodayBoolean(vehicle) ? (
        <div className="grid-item-normal-highlight">
          {vehicle.enddate}
        </div>
      ) : (
        <div className="grid-item-normal"> {vehicle.enddate}</div>
      )}
      <div className="grid-item-normal"> {vehicle.unitnumber || "N/A"} </div>
    </div>
    )
  }

  const renderVehiclePlate2 = (vehicle) => {
    return (<div className="grid-container-3-plate"
      key={vehicle._id}>
      <div className="full-row" style={{
        fontWeight: "bold", fontSize: "24px", color: "#1976d2",
        borderBottom: "2px solid #1976d2", padding: "5px",
        marginBottom: "10px", overflowX: "hidden",
        border: "0px solid white"
      }}>
        {vehicle.plate} ({vehicle.plate_state.substring(0, 2)})
      </div>


      <div className="grid-item-bold">User</div>
      <div className="grid-item-bold">Checkout</div>
      <div className="grid-item-bold">Unit</div>
      <div className="grid-item-normal"> {vehicle.carownertype === 'dayuseonly' ? 'Day' : vehicle.carownertype || "N/A"} </div>
      {getVehicleIsActiveTodayBoolean(vehicle) ? (
        <div className="grid-item-normal-highlight">
          {vehicle.enddate}
        </div>
      ) : (
        <div className="grid-item-normal"> {vehicle.enddate}</div>
      )}
      <div className="grid-item-normal"> {vehicle.unitnumber || "N/A"} </div>
    </div>)
  }


  const renderVehicleCard = (vehicle) => {
    return (
      <div className="grid-container-3_oldhoa" key={vehicle._id}>

        <div className="full-row" style={{
          fontWeight: "bold", fontSize: "24px", color: "#1976d2",
          borderBottom: "2px solid #1976d2", padding: "5px",
          marginBottom: "10px"
        }}>
          {vehicle.plate + (vehicle.plate_state ? ` (${vehicle.plate_state})` : "")}
        </div>

        <div className="full-row" style={{ marginBottom: '5px' }}>{vehicle.carowner_lname || "N/A"}, {vehicle.carowner_fname || "N/A"}

        </div>

        <div className="full-row" style={{ fontSize: '.7rem', marginBottom: '5px' }}>{formatPhoneNumber(vehicle.carownerphone) || "N/A"}</div>

        <div className="grid-item-bold">Unit</div>
        <div className="grid-item-bold">{vehicle.carownertype}</div>
        <div className="grid-item-bold">Type</div>

        <div className="grid-item-normal row-with-gap">{vehicle.unitnumber || "N/A"}</div>
        <div className="grid-item-bold row-with-gap">&nbsp;</div>
        <div className="grid-item-normal row-with-gap">{vehicle.vehicle_type || "N/A"}</div>

        <div className="grid-item-bold">Make</div>
        <div className="grid-item-bold">Model</div>
        <div className="grid-item-bold">Year</div>

        <div className="grid-item-normal row-with-gap">{vehicle.make || "N/A"}</div>
        <div className="grid-item-normal row-with-gap">{vehicle.model || "N/A"}</div>
        <div className="grid-item-normal row-with-gap">{vehicle.year || "N/A"}</div>

        <div className="grid-item-bold">Check In</div>
        <div className="grid-item-bold">Check Out</div>
        <div className="grid-item-bold">Active</div>

        <div className="grid-item-normal">{vehicle.startdate}</div>
        <div className="grid-item-normal">{vehicle.enddate}</div>
        <div className="grid-item-normal"><b>{getVehicleActiveStatusBoolean(vehicle) ? "Yes" : "No"} </b></div>




        <div className="grid-item-bold">Payment</div>
        <div className="grid-item-bold" style={{ backgroundColor: "#ffffff" }}>
          {vehicle.requires_payment == 1 ? (
            "Pay Now"
          ) : vehicle.requires_payment == 2 ? (<b>Paid</b>) : (<b>Free</b>)}
        </div>
      </div>
    )
  }


  const handleShowTable = () => {
    if (showTable) {
      setShowTable(false)
    } else {
      setShowTable(true)

    }
  };



  const handleShowPlate = () => {
    if (isPlateVisible) {
      setIsPlateVisible(false)
    } else {
      setIsPlateVisible(true)

    }
  };

  const handleShowGrid = () => {
    if (isGridVisible) {
      setIsGridVisible(false)
    } else {
      setIsGridVisible(true)

    }
  };

   const handleShowOwnerVehicles = () => {
    if (showOwnerVehicles) {
      setShowOwnerVehicles(false)
    } else {
      setShowOwnerVehicles(true)
    }
  };

  


  let role = "owner";

  let bgcolor = 'white';
// disabled={showTable}>

  const renderTitleBar = () => {
    return (<div>
      <button className="navbutton2" onClick={handleShowGrid}
        disabled={false}>
        {isGridVisible ?
          (<span className="strike">
            Violations</span>)
          : (<span>Violations</span>)
        }
      </button>
      <button className="navbutton2" onClick={handleShowPlate}
        disabled={showTable}>
        {isPlateVisible ? "Details" : "Plates"}
      </button>
      <button className="navbutton2" onClick={handleShowTable}
        disabled={isGridVisible}>
        {showTable ?
          (<span className="strike">
            Table</span>)
          : (<span>Table</span>)
        }
      </button>
      <button className="navbutton2" onClick={handleShowOwnerVehicles}>
        {showOwnerVehicles ?
          (<span className="strike">
            Owner Vehicles</span>)
          : (<span>Owner Vehicles</span>)
        }
      </button>
     
      </div>
    )
  }

  const renderGridIsVisible = () => {
    const isPhonePortrait = /iPhone|Android/i.test(navigator.userAgent) && window.innerHeight > window.innerWidth;
    let maxwid = isPhonePortrait ? '130px' : '260px';


    return (
      // <div className='onsite-grid-container-2'>
      <div className="grid-flex-container">
      {/* <div className="standardtitlebar380" style={{marginTop:"15px"}}>Onsite Vehicles</div> */}
        <div className="grid-flex-container">
          {!showTable && (
            filteredVehicles.map((vehicle, index) => (
              isPlateVisible ? renderVehiclePlate2(vehicle) :
                renderVehiclePlate(vehicle)
            ))
          )}
        </div>

        {/* <div className="flex-container bg_lightgray" style={{
          overflowY: 'auto',
          border: "0px solid yellow",
          maxWidth: maxwid
        }}> */}
          {/* <div style={{ display: 'flex', width: "100%", justifyContent: "space-between" }}>
            <div className="header-title" style={{ marginLeft: "10px" }}>Violations</div>
            <div onClick={handleShowGrid} className="close-button" >
              <FontAwesomeIcon
                icon={faXmark}
              />
            </div>
          </div> */}
          {/* <div style={{
            maxHeight: '350px',
            width: '90%',
            overflowY: 'auto',
            overflowX: 'hidden',
            // backgroundColor: "#e0e0e0"
          }}>
            <ViolationsAccordion hoaId={hoaId} />
          </div> */}

        <div className="violation-accordian-container">
          <div style={{ display: 'flex', width: "95%", justifyContent: "space-between" }}>
            <div className="header-title" style={{ marginLeft: "10px" }}>Violations</div>
            <div onClick={handleShowGrid} className="close-button" >
              <FontAwesomeIcon
                icon={faXmark}
              />
            </div>
          </div>
          <ViolationsAccordion hoaId={hoaId} initialPlate={plateSearch} />
        </div>

        {/* </div> */}
      </div>

    )
  }

  const renderGridIsNotVisible = () => {
    return (
      
      <div className='grid-flex-container'>
        {!showTable && (
          filteredVehicles.map((vehicle, index) => (
            isPlateVisible ? renderVehiclePlate2(vehicle) :
              renderVehiclePlate(vehicle)
          ))
        )}
      </div>
    )
  }

   const renderOwnerVehicles = () => {
    return (
      <>
      <div className="standardtitlebar320" style={{marginTop:"15px"}}>Owner Vehicles</div>
      <div className='grid-flex-container'>
        
      
          {filteredOwnerVehicles.map((vehicle, index) => (
           
              renderVehiclePlate(vehicle)
          ))}
      </div>
      </>
    )
  }

  return (
    <div style={{
      minHeight: "100vh", backgroundColor: "#f5f5f5",
      backgroundImage: `url('${backgroundImage}')`, backgroundSize: "cover",
      backgroundPosition: "center", backgroundAttachment: "fixed"
    }}>

      <DashboardNavbar title="Onsite Vehicles" title2={hoa && hoa.name} buttons={loggedInUser?.role === 'enforcer' ? navButtonsEnforcer : navButtons} />
      <div className="page-content">

        <div className="phoneview">
          <div className="standardtitlebar320" style={{ border: "0px solid yellow " }}>
            {renderTitleBar()}
          </div>
        </div>
        <div className="tableview">
          <div className="standardtitlebar380" style={{ border: "0px solid yellow " }}>
            {renderTitleBar()}
          </div>
        </div>


        <div className="standardtitlebar380 onsite-plate-search-bar">
          <label htmlFor="plate-search">Filter</label>
          <span className={isIPhone ? "onsite-plate-search-iphone" : undefined}>
            <input
              id="plate-search"
              className="standardinput plate-search-input"
              type="search"
              value={plateSearch}
              onChange={(event) => setPlateSearch(event.target.value)}
              placeholder="Enter license plate"
            />
            {isIPhone && plateSearch && (
              <button
                type="button"
                className="onsite-plate-search-clear"
                aria-label="Clear plate search"
                onClick={() => setPlateSearch("")}
              >
                <FontAwesomeIcon icon={faXmark} />
              </button>
            )}
          </span>
        </div>
        <div className="standardtitlebar320" style={{marginTop:"15px"}}>Onsite Vehicles</div>


        {vehiclesError && (
          <div className="displayerror">
            Error: {vehiclesError}
          </div>
        )}

        {vehiclesLoading && (
          <div className="ajaxloading">
            Loading vehicles...
          </div>
        )}

        {!vehiclesLoading && filteredVehicles.length === 0 && (
          <div className="displayerror">
            {plateQuery ? "No matching license plates found" : "No onsite vehicles found"}
          </div>
        )}

        {showTable && (
          
          <div style={{ overflowX: "auto", maxWidth: "100%" }}>
            <div style={{
              minWidth: "800px",
              overflowX: "auto"
            }}>
              <VehiclesTableOnsite
                vehicles={filteredVehicles}
                role={role}
                sortColumn={sortColumn}
                sortDirection={sortDirection}
                handleSort={handleSort}
                getVehicleActiveStatusBoolean={getVehicleActiveStatusBoolean}
                utcDateOnly={utcDateOnly}
              />
            </div></div>
        ) 
        }


        {isGridVisible ? renderGridIsVisible() : renderGridIsNotVisible()}

         {/* {showOwnerVehicles && renderOwnerVehicles()} */}

          {showTable && showOwnerVehicles ? (
            <>
             <div className="standardtitlebar320" style={{marginTop:"15px"}}>Owner Vehicles</div>
          <div style={{ overflowX: "auto", maxWidth: "100%" }}>
            <div style={{
              minWidth: "800px",
              overflowX: "auto"
            }}>
              <VehiclesTableOnsite
                vehicles={filteredOwnerVehicles}
                role={role}
                sortColumn={sortColumn}
                sortDirection={sortDirection}
                handleSort={handleSort}
                getVehicleActiveStatusBoolean={getVehicleActiveStatusBoolean}
                utcDateOnly={utcDateOnly}
              />
            </div></div></>
        ) : ( 
           showOwnerVehicles && renderOwnerVehicles())
        }


      </div>
    </div>
  );
}

/*
Solid Style: <i class="fas fa-window-close"></i> 
— View on Font AwesomeRegular Style: <i class="far fa-window-close"></i> — View on Font Awesome
*/
