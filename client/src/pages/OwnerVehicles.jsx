import React, { use, useEffect, useState } from "react";
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faPlus, faSquareCheck, faSquare, faXmark } from '@fortawesome/free-solid-svg-icons';
import { useParams, useNavigate, useLocation } from "react-router-dom";
import { useHoa } from "../context/HoaContext";
import { useError } from "../context/ErrorContext";
import { useLoggedInUser } from "../hooks/useLoggedInUser";
import axios from "../services/api";
import DashboardNavbar from "../components/DashboardNavbar";
import VehiclesGridPhone from "../components/VehiclesGridPhone";
import VehiclesTableUpdate from "../components/VehiclesTableUpdate";
import ViolationsAccordion from "../components/ViolationsAccordion";

import { getVehicleActiveStatusBoolean, utcDateOnly, daypassVehicleCount, anyDaypassVehicleCount, 
  getVehicleTypeGroups, handleFilterApply } from "../utils/vehicleHelpers";
import { doesUnitHaveDayUse } from "../utils/unitHelpers";
import { getHoaDayUseOnlyVehicles,getHoaActiveDayUseOnlyVehicles } from "../utils/hoaHelpers";

import ModalAlert from "../components/ModalAlert";
import { getAWSResource } from "../utils/awsHelper";
import { vehicleMessageHelper } from "../utils/vehicleMessageHelper";



export default function OwnerVehicles() {
  const { hoaId, role: routeRole } = useParams();
  const navigate = useNavigate();
  const { hoa, loading, error, fetchHoaById } = useHoa();
  const { setAppError } = useError();
  const [vehicles, setVehicles] = useState([]);
  const [vehiclesLoading, setVehiclesLoading] = useState(true);
  const [vehiclesError, setVehiclesError] = useState(null);
  const [vehiclesRefreshVersion, setVehiclesRefreshVersion] = useState(0);
  const [sortColumn, setSortColumn] = useState("plate");
  const [sortDirection, setSortDirection] = useState("asc");
  const { user: loggedInUser, loading: userLoading, clearLoggedInUser } = useLoggedInUser();
  const [role, setRole] = useState(null);
  const [ownerId, setOwnerId] = useState(null);
  const [filterType, setFilterType] = useState("all");
  const [plateSearch, setPlateSearch] = useState("");
  const [unitSearch, setUnitSearch] = useState("");
//  const [filterDate, setFilterDate] = useState("");
 // const [allRawVehicles, setAllRawVehicles] = useState([]);
 // const [allVehicles, setAllVehicles] = useState([]);
//  const [allActiveCount, setAllActiveCount] = useState(0);
//  const [allActiveVehicles, setAllActiveVehicles] = useState([]);
  const [isVisible, setIsVisible] = useState(false);
  const [modal, setModal] = useState({ isOpen: false, type: "alert", title: "", message: "", onConfirm: null, onCancel: null });
  const [showTable, setShowTable] = useState(false);
  const [showViolations, setShowViolations] = useState(false);
  const [showFilters, setShowFilters] = useState(false);
  const [showUnitId, setShowUnitId] = useState("");
  const [unitForOwner, setUnitForOwner] = useState(null);
//  const [logonType, setLogonType] = useState("owner");
// const [activeVehicles, setActiveVehicles] = useState(0);
  const [disableAddButton, setDisableAddButton] = useState(false);
  const [maxDaypassTemplates, setMaxDaypassTemplates] = useState(2);
  const [countOtherExpired, setCountOtherExpired] = useState(0);
  const [overActiveLimitMsg, setOverActiveLimitMsg] = useState(null);
  const [rawVehicles, setRawVehicles] = useState([]);


  // const vehicleOwnerTypeAry =
  //   [
  //     { value: 'owner', label: 'Owner' },
  //     { value: 'friend', label: 'Friend/Family' },
  //     { value: 'tenant', label: 'Tenant' },
  //     { value: 'dayuseonly', label: 'Day Pass' }
  //   ]
  const vehicleOwnerTypeAry = hoa?.parking_types_array ?? [];
  const activeFilterType = filterType === "all" || filterType === "dayuseonly"  || filterType === "renter" ||  filterType === "handicapped" ||vehicleOwnerTypeAry.some(type => type.value === filterType)
    ? filterType
    : vehicleOwnerTypeAry[0]?.value ?? "all";

   //  console.log('activeFilterType',activeFilterType)


  const formatLocalDate = (date) => `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;



  useEffect(() => {
    if (userLoading) {
      return; // Still loading, wait
    }
    // console.log("Token:", localStorage.getItem("token"));
    if (loggedInUser) {
      setRole(loggedInUser.role);
      setOwnerId(loggedInUser._id);
      setShowUnitId(loggedInUser.unitnumber);
    //  setLogonType(localStorage.getItem('logonType'));
    //  console.log('localStorage.getItem(logonType)',localStorage.getItem('logonType'))
      if (localStorage.getItem('logonType') === 'tenant') {
        setDisableAddButton(true)
      }


    } else {
      console.log("owner vehicles loggedInUser is null")
    }
  }, [loggedInUser, userLoading]);

  useEffect(() => {
    if (userLoading || !hoaId || !loggedInUser?.unitnumber) {
      setUnitForOwner(null);
      return;
    }

    let cancelled = false;
    const fetchUnit = async () => {
      try {
        const response = await axios.get(`/units/${encodeURIComponent(hoaId)}/${encodeURIComponent(loggedInUser.unitnumber)}`);
        if (!cancelled) {
          // console.log('the unit is',response.data)
          setUnitForOwner(response.data);
        }
      } catch (err) {
        if (!cancelled) {
          setUnitForOwner(null);
          console.error("Error fetching unit:", err);
        }
      }
    };

    fetchUnit();
    return () => { cancelled = true; };
  }, [hoaId, userLoading, loggedInUser?.unitnumber]);

  useEffect(() => {
    if (userLoading) {
      return; // Still loading, wait
    }
    let qry = "";
    if (hoaId) {
      const fetchVehicles = async () => {
        try {
          setVehiclesLoading(true);

          // we get all vehicles for the unit not just the ownerid
          qry = `/vehicles/${hoaId}/allvehicles/${showUnitId}`
          //   console.log("OwnerVehicles.jsx qry:", qry);
          if (role === "admin") {
            qry = `/vehicles/adminvehicles/${hoaId}`
          }

          const response = await axios.get(qry);
          const responseData = response.data;

          const rawVehiclesWithStatus = responseData.map(v => ({
            ...v,
            calculatedActiveFlag: getVehicleActiveStatusBoolean(v)
          }));

          setRawVehicles(rawVehiclesWithStatus);

          // console.log('vehicles from fetchVehicles',rawVehiclesWithStatus)

          const veh_grp_ary = getVehicleTypeGroups(responseData);
          //  console.log('FV 140 veh_grp_ary',veh_grp_ary)

          setCountOtherExpired(veh_grp_ary.otherexpiredvehs.count)

          //     console.log('ALL VEHICLES IN UNIT',responseData);

          // const updatedVehicles = responseData.filter(v => {
          //   return v.carownertype !== 'renter';
          // }).map(v => ({
          //   ...v,
          //   calculatedActiveFlag: getVehicleActiveStatusBoolean(v)
          // }));

          const todayStr = formatLocalDate(new Date());

          // this does not filter anything
          // const rawvehicles = responseData
          // .filter(v => {
          //   return true; //v.carownertype !== 'renter';
          // }).map(v => ({
          //   ...v,
          //   calculatedActiveFlag: getVehicleActiveStatusBoolean(v)
          // }));

          // const rawvehicles = responseData
          //   .filter(v => v.createdbytype !== 'other' || !['dayuseonly', 'renter'].includes(v.carownertype) || !v.enddate || v.enddate >= todayStr)
          //   .map(v => ({
          //     ...v,
          //     calculatedActiveFlag: getVehicleActiveStatusBoolean(v)
          //   }));


          // this clears out all dayuseonly and renter records that were created on nonowner (other) side
          const rawvehicles = responseData
            .filter(v => {
              const isExpiredOtherVehicle = v.createdbytype === 'other' &&
                ['dayuseonly', 'renter'].includes(v.carownertype) &&
                v.enddate && v.enddate < todayStr;
              return !isExpiredOtherVehicle;
            })
            .map(v => ({
              ...v,
              calculatedActiveFlag: getVehicleActiveStatusBoolean(v)
            }));


 //console.log('vehicles from fetchVehicles rawvehicles',rawvehicles)


        //  setAllRawVehicles(rawvehicles);

          //  console.log('rawvehicles', rawvehicles);
         // let gpa = getVehicleTypeGroups(rawvehicles);
          //  console.log('gpa', gpa)

        //  let activeVehicles = rawvehicles.filter(v => v.calculatedActiveFlag === true);
          //   console.log('activeVehicles', activeVehicles);
        //  setAllActiveCount(activeVehicles.length);
        //  setAllActiveVehicles(activeVehicles);

          const updatedVehicles = [...rawvehicles];



          // console.log('updatedVehicles vehicles', updatedVehicles);
          let updatedVehicles2 = [...updatedVehicles];


        //  if (role === 'tenant') {
            // or whatever 
            // updatedVehicles2 = updatedVehicles.filter(v => v.carownertype === "tenant" || v.carownertype === "friend");
         //   updatedVehicles2 = updatedVehicles.filter(v => v.carownertype === "tenant");
       //   }

         // let updatedVehicles3 = [...updatedVehicles2]


        //  setActiveVehicles(updatedVehicles3);
          // keep vehicles in order
          // updatedVehicles2.sort((a, b) => {
          //   let valueA, valueB;
          //   valueA = a.calculatedActiveFlag || "";
          //   valueB = b.calculatedActiveFlag || "";
          //   return String(valueB).localeCompare(String(valueA));
          // });

          // console.log('updatedVehicles3', updatedVehicles3);
          // console.log('WE ARE ABOUT TO SET-ALL-VEHICLES updatedVehicles.  these are vehicles sans renter.  FOR NOW USE RAWVEHICLES',rawvehicles)

          //  setAllVehicles(updatedVehicles);

       //   setAllVehicles(rawvehicles);
         // setVehicles(rawVehiclesWithStatus)
          // if (role === "xadmin") {
          //    setVehicles(rawVehiclesWithStatus)
          // } else {
             setVehicles(rawvehicles)
        //  }
          setVehiclesError(null);
        } catch (err) {
          setVehiclesError(err.message || "Failed to load vehicles");
          //  console.error("Error fetching vehicles:", err);
        } finally {
          setVehiclesLoading(false);
        }
      };

      fetchVehicles();
    }
  }, [hoaId, ownerId, role, vehiclesRefreshVersion]);

  // useEffect(() => {
  //   const veh_grp_ary = getVehicleTypeGroups(rawVehicles);
  //   console.log('allActiveCount',allActiveCount)
  //   console.log(' veh_grp_ary.allactivevehs.count', veh_grp_ary.allactivevehs.count)
  //   if (role === "admin" || vehiclesLoading || unitForOwner?.hoaid !== hoaId || unitForOwner?.unitnumber !== loggedInUser?.unitnumber) {
  //     setOverActiveLimitMsg(null);
  //     return;
  //   }
  //   setOverActiveLimitMsg(allActiveCount - veh_grp_ary.dayusemultivehs.count > Number(unitForOwner.parking_allowed_owner)
  //     ? <>The active vehicle count: {allActiveCount}<br />is over your limit: {unitForOwner.parking_allowed_owner}</>
  //     : null);
  // }, [role, vehiclesLoading, unitForOwner, hoaId, loggedInUser?.unitnumber, allActiveCount]);

useEffect(() => {
    const veh_grp_ary = getVehicleTypeGroups(rawVehicles);
    if (role === "admin" || vehiclesLoading || unitForOwner?.hoaid !== hoaId || unitForOwner?.unitnumber !== loggedInUser?.unitnumber) {
      setOverActiveLimitMsg(null);
      return;
    }
    //  console.log(' veh_grp_ary.allactivevehs.count', veh_grp_ary.allactivevehs.count)
    //  console.log(' veh_grp_ary.dayusemultivehs.count', veh_grp_ary.dayusemultivehs.count)
    //  console.log('unitForOwner.parking_allowed_owner', unitForOwner.parking_allowed_owner)

 //   let duva = 0;

      // getHoaDayUseOnlyVehicles(hoaId)
      //   .then(dayUseVehicles => {
      //     console.log('day count from hoa helper', dayUseVehicles.length)})
      //   .catch(error => console.error('Error fetching HOA day-use vehicles:', error));

      getHoaActiveDayUseOnlyVehicles(hoaId)
        .then(dayUseVehicles => {
          const duova = dayUseVehicles.length;
       //   console.log('active day count from hoa helper', dayUseVehicles.length)
          if (duova >= hoa.daypasses_allowed_hoa) {
             setOverActiveLimitMsg(<>We are over the<br />HOA day pass limit of {hoa.daypasses_allowed_hoa}</>)
          }
        })
        .catch(error => console.error('Error fetching HOA day-use vehicles:', error));


     //  console.log('hoa.daypasses_allowed_hoa',hoa.daypasses_allowed_hoa) 


    // setOverActiveLimitMsg(veh_grp_ary.allactivevehs.count - veh_grp_ary.dayusemultivehs.count > Number(unitForOwner.parking_allowed_owner)
    //   ? <>The active vehicle count: {veh_grp_ary.allactivevehs.count}<br />is over your limit: {unitForOwner.parking_allowed_owner}</>
    //   : null);
  }, [role, vehiclesLoading, unitForOwner, hoaId, loggedInUser?.unitnumber, rawVehicles]);



  const unitQuery = unitSearch.trim().toLowerCase();
  const plateQuery = plateSearch.trim().toLowerCase();


  // JJVFIX not sure what happens here not filtering out renters for admin
  // this will not show the renter vehicles in the display



  // const filteredVehicles = loggedInUser?.role === "admin"
  //   ? handleFilterApply(vehicles, activeFilterType, vehicleOwnerTypeAry).filter(vehicle =>
  //     String(vehicle.plate ?? "").toLowerCase().includes(plateQuery) &&
  //     String(vehicle.unitnumber ?? "").toLowerCase().includes(unitQuery)
  //   )
  //   : loggedInUser?.role === "tenant"
  //     ? vehicles.filter(v => v.createdbyrole === "tenant" || v.carownertype === "tenant")
  //     : loggedInUser?.role === "rentalmanager"
  //       ? vehicles.filter(v => v.carownertype !== "renter" && v.createdbyrole !== "tenant" && v.createdbyrole !== "")
  //       : vehicles;

   const filteredVehicles = loggedInUser?.role === "admin"
    ? handleFilterApply(vehicles, activeFilterType, vehicleOwnerTypeAry).filter(vehicle =>
      String(vehicle.plate ?? "").toLowerCase().includes(plateQuery) &&
      String(vehicle.unitnumber ?? "").toLowerCase().includes(unitQuery)
    )
    : loggedInUser?.role === "tenant"
      ? vehicles.filter(v => v.createdbyrole === "tenant" || v.carownertype === "tenant")
      : loggedInUser?.role === "rentalmanager"
        ? vehicles.filter(v => v.carownertype !== "renter" && v.createdbyrole !== "tenant" && v.createdbyrole !== "")
        : loggedInUser?.role === "owner"
          ? vehicles.filter(v => v.carownertype !== "renter")
          : []

  //.filter(v => v.carownertype !== "renter")
  //    const filteredVehicles = loggedInUser?.role === "admin"
  // ? vehicles.filter(vehicle =>
  //   String(vehicle.plate ?? "").toLowerCase().includes(plateQuery) &&
  //   String(vehicle.unitnumber ?? "").toLowerCase().includes(unitQuery)
  // )
  // : loggedInUser?.role === "tenant"
  //   ? vehicles.filter(v => v.createdbyrole === "tenant")
  //   : vehicles.filter(v => v.carownertype !== "renter");

  //console.log('filtered vehicles should be all of them in vehicles sans the renter vehicles', filteredVehicles)

  // useEffect(() => {
  //   setVehicles(handleFilterApply(allVehicles));
  // }, [allVehicles, filterType]);
  //? vehicles.filter(v => v.carownertype === "tenant" ||  v.createdbyrole === "tenant")
  //: vehicles.filter(v => v.carownertype !== "renter" && v.createdbyrole !== "tenant" &&  v.createdbytype !== "other");
  //&&  v.createdbyrole !== "tenant"
  // &&  v.createdbyrole !== "tenant" &&  v.createdbyrole !== ""

  // for default use
  //   &&  v.createdbyrole !== "tenant" &&  v.createdbyrole !== ""
  //filter(v => v.carownertype !== "renter")

  // useEffect(() => {
  //   setVehicles(allVehicles);
  // }, [allVehicles]);




  if (loading) {
    return <div style={{ padding: "20px" }}>Loading Vehicle data...</div>;
  }

  if (error) {
    setAppError(error);
    navigate(`/${hoaId}/error`);
    return null;
  }

  const handleBackToDashboard = () => {
    navigate(`/${hoaId}/dashboard`);
  };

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
      } else if (column === "ownertype") {
        valueA = (a.carownertype || "").toLowerCase();
        valueB = (b.carownertype || "").toLowerCase();
      }
      else if (column === "unit") {
        valueA = (a.unitnumber || "").toLowerCase();
        valueB = (b.unitnumber || "").toLowerCase();
      }
      else if (column === "enddate") {
        valueA = (a.enddate || "").toLowerCase();
        valueB = (b.enddate || "").toLowerCase();
      } else if (column === "active") {
        valueA = a.calculatedActiveFlag || "";
        valueB = b.calculatedActiveFlag || "";
      } else if (column === "handicapped") {
        valueA = a.handicapped || "";
        valueB = b.handicapped || "";
      }
      if (newDirection === "asc") {
        return String(valueA).localeCompare(String(valueB));
      } else {
        return String(valueB).localeCompare(String(valueA));
      }
    });
    setVehicles(sorted);
  };

  const handleDetailsClick = async (vehicle) => {

    const vid = vehicle._id;
    const uid = vehicle.unitnumber;

    try {

      //  console.log('ov handle details click vehicle:', vehicle.carownertype);
      // editing allowed for all
      // if (vehicle.carownertype === "renter" && loggedInUser.role !== "admin") {
      //   setModal({
      //     isOpen: true,
      //     type: "alert",
      //     title: "Validation Error",
      //     message: `Owners cannot modify renter vehicles.`,
      //     confirmText: "OK",
      //     onConfirm: () => {
      //       setModal(prev => ({ ...prev, isOpen: false }));
      //     },
      //   });
      //   return;
      // }

      //  if (loggedInUser.role === "rentalmanager") {
      //   setModal({
      //     isOpen: true,
      //     type: "alert",
      //     title: "Validation Error",
      //     message: `Rental Managers cannot modify vehicles.`,
      //     confirmText: "OK",
      //     onConfirm: () => {
      //       setModal(prev => ({ ...prev, isOpen: false }));
      //     },
      //   });
      //   return;
      // }

      const qry = `/${hoaId}/vehicledetails/modify/${vid}`;
      // console.log("ownervehicles.js handleDetailsClick clicked qry", qry);
      let unitNumber = uid; //loggedInUser ? loggedInUser.unitnumber : "999999999999";
      let arole = "owner";


      navigate(qry, {
        state: {
          nonownerType: vehicle.carownertype,
          unitNumber: unitNumber,
          role: loggedInUser.role,
          vehicles: vehicles,
          ownerOfUnit: loggedInUser,
          vehid: vid,
          unit: unitForOwner,
          carownertype: vehicle.carownertype,
          pincodeAction: "",
          createdfrom: "ownervehicles",

        }
      });
    } catch (err) {
      setModal({
        isOpen: true,
        type: "alert",
        title: "Error",
        message: err.response?.data?.message || err.message || "Failed to load unit inventory limit.",
        confirmText: "OK",
        onConfirm: () => setModal(prev => ({ ...prev, isOpen: false }))
      });
    }
    //vid } });
    //navigate(qry);
  };



  const showFailureMessage = () => {
    if (hoa?.hoaid !== hoaId) return null;
    const pincodeAction = 'standard';
    const containsDaypassCount = 0;
    const createdfrom = 'ownervehicles';
    const messagetoshow = vehicleMessageHelper(createdfrom, vehicles, unitForOwner, pincodeAction, hoa);
    if (messagetoshow !== null) {
      setModal({
        isOpen: true,
        type: "alert",
        title: "Validation Error",
        message: messagetoshow,
        confirmText: "OK",
        onConfirm: () => {
          setModal(prev => ({ ...prev, isOpen: false }));
        },
      });
      return null;
    }

  }



  const handleCreateClick = async (pin_code_action) => {

    pin_code_action = "";

    const veh_grp_ary = getVehicleTypeGroups(vehicles);
     //  console.log('create veh_grp_ary',veh_grp_ary)

    const maxdaypasstemplates = 2;

    const uid = loggedInUser?.unitnumber;
    if (!hoaId || !uid) {
      setModal({
        isOpen: true,
        type: "alert",
        title: "Error",
        message: "Unable to determine the unit for this user.",
        confirmText: "OK",
        onConfirm: () => setModal(prev => ({ ...prev, isOpen: false }))
      });
      return;
    }
    // if (veh_grp_ary.dayusemultivehsany.count >= maxDaypassTemplates) {
    //   setModal({
    //     isOpen: true,
    //     type: "alert",
    //     title: "Error",
    //     message: "You can only have 2 day pass templates.",
    //     confirmText: "OK",
    //     onConfirm: () => setModal(prev => ({ ...prev, isOpen: false }))
    //   });
    //   return;

    // }


    if (showFailureMessage() === null) {
      return;
    }

    // if (loggedInUser.role === "rentalmanager") {
    //   setModal({
    //     isOpen: true,
    //     type: "alert",
    //     title: "Validation Error",
    //     message: `Rental Managers cannot add vehicles.`,
    //     confirmText: "OK",
    //     onConfirm: () => {
    //       setModal(prev => ({ ...prev, isOpen: false }));
    //     },
    //   });
    //   return;
    // }

    try {
      const response = await axios.get(`/units/${encodeURIComponent(hoaId)}/${encodeURIComponent(uid)}`);
      const unit = response.data;
      if (!unit) {
        const contact = hoa?.contact_information?.find(item => item.contact_id === "pm_renter");
        const contactDetails = [contact?.phone_description, contact?.phone_number, contact?.email].filter(Boolean).join(" ** ");
        //  const contactDetails = [contact?.phone_description, contact?.phone_number, contact?.email].filter(Boolean);
        let cstr = "";
        // contactDetails.forEach(element => {
        //   cstr += element + "<br />";

        // });
        setModal({
          isOpen: true,
          type: "alert",
          title: "Unit Not Found",
          message: <>Your unit is not registered for this HOA.<br />Please contact {contactDetails || "your property manager"}.</>,
          confirmText: "OK",
          onConfirm: () => setModal(prev => ({ ...prev, isOpen: false }))
        });
        return;
      }

      setUnitForOwner(unit);
      let parkingLimitInventory = Number(unit.inventory_allowed_owner);
     



      let msg = (<>Vehicle limit reached. <br /> You may only have <br />{parkingLimitInventory} vehicles in your inventory.</>);


      if (vehicles.length >= parkingLimitInventory + veh_grp_ary.rentervehs.count  + veh_grp_ary.dayusemultivehs.count) { // dont count active renter vehs
        setModal({
          isOpen: true,
          type: "alert",
          title: "Validation Error",
          message: msg,
          confirmText: "OK",
          onConfirm: () => setModal(prev => ({ ...prev, isOpen: false }))
        });
        return;
      }


      navigate(`/${hoaId}/vehicledetails/create/${uid}`, {
        state: {
          nonownerType: 'owner',
          unitNumber: uid,
          role: loggedInUser.role,
          vehicles: vehicles,
          ownerOfUnit: loggedInUser,
          vehid: '',
          unit: unit,
          carownertype: '',

          // numberOfVehicles: vehicles.length,
          createdfrom: 'ownervehicles',
          pincodeValue: '',
          pincodeAction: pin_code_action
        }
      });
    } catch (err) {
      setModal({
        isOpen: true,
        type: "alert",
        title: "Error",
        message: err.response?.data?.message || err.message || "Failed to load unit inventory limit.",
        confirmText: "OK",
        onConfirm: () => setModal(prev => ({ ...prev, isOpen: false }))
      });
    }
  };
  const handlePaymentClick = (vehicle) => {
    console.log("Payment click for vehicle id:", vehicle._id);
    if (vehicle.carownertype === "renter") {
      setModal({
        isOpen: true,
        type: "alert",
        title: "Validation Error",
        message: `Owners cannot modify renter vehicles.`,
        confirmText: "OK",
        onConfirm: () => {
          setModal(prev => ({ ...prev, isOpen: false }));
        },
      });
      return;
    }

    navigate(`/${hoaId}/payment`, {
      state: {
        vehicleId: vehicle._id,
        unitNumber: loggedInUser.unitnumber, userId: ownerId, hoaId: hoaId, role: "owner"
      }
    });

  }
  const handleShowHidenClick = () => {
    setIsVisible(!isVisible)
  }
  const handleShowFilterClick = () => {
    setShowFilters(!showFilters)
  }
  // const handleShowTableClick = () => {
  //   setShowVisible(!isVisible)
  // }

  const handleMakeInactive = (vehicle) => {
    const closeModal = () => setModal(prev => ({ ...prev, isOpen: false }));

    setModal({
      isOpen: true,
      type: "confirm",
      title: "Make Vehicle Inactive",
      message: "Are you sure you want to make this vehicle inactive?",
      confirmText: "Yes",
      cancelText: "No",
      onCancel: closeModal,
      onConfirm: async () => {
        closeModal();

        const yesterday = new Date();
        yesterday.setDate(yesterday.getDate() - 1);
        const inactiveDate = formatLocalDate(yesterday);

        try {
          await axios.put(`/vehicles/${vehicle._id}`, {
            ...vehicle,
            startdate: inactiveDate,
            enddate: inactiveDate
          });
          setVehiclesRefreshVersion(prev => prev + 1);
        } catch (err) {
          setModal({
            isOpen: true,
            type: "alert",
            title: "Error",
            message: err.response?.data?.message || err.message || "Failed to inactivate vehicle.",
            confirmText: "OK",
            onConfirm: closeModal
          });
        }
      }
    });
  };

  const handleShowTable = () => {
    if (showTable) {
      setShowTable(false)
    } else {
      setShowTable(true)
    }
  };
  const handleShowViolations = () => {
    if (showViolations) {
      setShowViolations(false)
    } else {
      setShowViolations(true)
    }
  };


  const navButtons = [
    {
      label: "Dashboard",
      onClick: handleBackToDashboard,
      which: "goback"
    }
  ];
  let backgroundImage = '';
  let ttitle2 = "";
  if (hoa) {
    backgroundImage = getAWSResource(hoa, 'BI');
    // ttitle2 = hoa.name + " -  " + role;
    ttitle2 = hoa.name;
    // console.log("VEHICLES LENGTH IS ",vehicles.length );
  }

  let titlestr = "Owner Vehicles " + localStorage.getItem('unitNumber');
  if (role === "admin") {
    titlestr = "Admininistrator All Vehicles";
  } else if (role === "rentalmanager") {
    titlestr = "Rental Manager Vehicles " + localStorage.getItem('unitNumber');
  } else if (role === "tenant") {
    titlestr = "Tenant Vehicles " + localStorage.getItem('unitNumber');
  }


  const renderTitleBarTable = () => {
    return (<div >

    
        {loggedInUser && loggedInUser.role === "admin" && (
          <>
            <div>
              <select className="standardselect"
                value={activeFilterType}
                onChange={(e) => setFilterType(e.target.value)}
              >

                {vehicleOwnerTypeAry.map(type => (
                  <option key={type.value} value={type.value}>
                    {type.label}
                  </option>
                ))}
                 <option value="renter" >Renter</option>
                <option value="dayuseonly" >Day Pass</option>
                <option value="handicapped" >Handicapped</option>
                <option value="all" >All</option>
              </select>


            </div>
          </>

        )}
  <div className="button-grid">

        {loggedInUser && loggedInUser.role !== "admin" && (
          <>
            <button className="navbutton3"
              onClick={() => handleCreateClick('standard')}
              disabled={disableAddButton}>
              <FontAwesomeIcon
                icon={faPlus}
              />  Add Vehicle
            </button>
          </>
        )}

         {loggedInUser && loggedInUser.role === "admin" && (
          <div>
           <button className="navbutton3"
            onClick={handleShowViolations}>
            {showViolations ?
              (<span className="strike">
                Violations</span>)
              : (<span>Violations</span>)
            }
          </button>
          </div>
        )}

        <button className="navbutton3"
          onClick={handleShowFilterClick}>
          {showFilters ?
            (<span className="strike">
              Sort</span>)
            : (<span>Sort</span>)
          }
        </button>
        <button className="navbutton3"
          onClick={handleShowTable}>
          {showTable ?
            (<span className="strike">
              Table</span>)
            : (<span>Table</span>)
          }
        </button>
        
        
      </div>
    </div>)
  }




  const renderTitleBarPhone = () => {
    return (<div>
      <div className="button-grid">
        {loggedInUser && loggedInUser.role === "admin" && (
          <>
            <div >
              <select className="standardselect"
                value={activeFilterType}
                onChange={(e) => setFilterType(e.target.value)}
              >

                {vehicleOwnerTypeAry.map(type => (
                  <option key={type.value} value={type.value}>
                    {type.label}
                  </option>
                ))}
                <option value="renter" >Renter</option>
                 <option value="dayuseonly" >Day Pass</option>
                 <option value="handicapped" >Handicapped</option>
                <option value="all" >All</option>

              </select>

            </div>
          </>
        )}
      </div>

      {loggedInUser && loggedInUser.role !== "admin" && (
        <div className="button-grid">

          <button className="navbutton4"
            onClick={() => handleCreateClick('standard')}
             disabled={disableAddButton}>
            <FontAwesomeIcon
              icon={faPlus}
            />  Add Vehicle
          </button>

        </div>
      )}


      <div className="button-grid">
         {loggedInUser && loggedInUser.role === "admin" && (
          <div>
           <button className="navbutton4"
            onClick={handleShowViolations}>
            {showViolations ?
              (<span className="strike">
                Violations</span>)
              : (<span>Violations</span>)
            }
          </button>
          </div>
        )}


        <button className="navbutton4"
          onClick={handleShowFilterClick}>
          {showFilters ?
            (<span className="strike">
              Sort</span>)
            : (<span>Sort</span>)
          }
        </button>
        <div>
          <button className="navbutton4"
            onClick={handleShowTable}>
            {showTable ?
              (<span className="strike">
                Table</span>)
              : (<span>Table</span>)
            }
          </button>
        </div>
       

      </div>




    </div>
    )
  }

  // const renderPlateSearch = () => {
  //   return (

  //   );
  // };



  const showVehiclesTable = showTable && !vehiclesLoading && filteredVehicles.length > 0;
  const isIPhone = /iPhone/i.test(navigator.userAgent);

  return (
    <div className="owner-vehicles-page" style={{ backgroundImage: `url('${backgroundImage}')` }}>
      <div
        className={showVehiclesTable ? "owner-vehicles-table-scroll" : undefined}
        role={showVehiclesTable ? "region" : undefined}
        aria-label={showVehiclesTable ? "Owner vehicles" : undefined}
        tabIndex={showVehiclesTable ? 0 : undefined}
      >
        <div className="owner-vehicles-controls">
          <DashboardNavbar title={titlestr} title2={ttitle2} buttons={navButtons} />
          <div className="page-content">




            <div className="tableview">
              <div className="standardtitlebar800" style={{ border: "0px solid yellow ", width: "520px" }}>
                {renderTitleBarTable()}
              </div>
            </div>
            <div className="phoneview">
              <div className="standardtitlebar320" style={{ border: "0px solid yellow " }}>
                {renderTitleBarPhone()}
              </div>
            </div>

            {loggedInUser?.role === "admin" && [
              { id: "unit-search", label: "Unit", placeholder: "Enter unit number", value: unitSearch, setValue: setUnitSearch },
              { id: "plate-search", label: "Plate", placeholder: "Enter license plate", value: plateSearch, setValue: setPlateSearch }
            ].map(({ id, label, placeholder, value, setValue }) => (
              <div key={id} className="standardtitlebar380 onsite-plate-search-bar">
                <label className="search-label" htmlFor={id}>{label}</label>
                <span className={isIPhone ? "onsite-plate-search-iphone" : undefined}>
                  <input
                    id={id}
                    className="standardinput plate-search-input"
                    type="search"
                    value={value}
                    onChange={(event) => setValue(event.target.value)}
                    placeholder={placeholder}
                  />
                  {isIPhone && value && (
                    <button
                      type="button"
                      className="onsite-plate-search-clear"
                      aria-label={`Clear ${label.toLowerCase()} search`}
                      onClick={() => setValue("")}
                    >
                      <FontAwesomeIcon icon={faXmark} />
                    </button>
                  )}
                </span>
              </div>
            ))}




            {/* for testing <div className="phoneview">
              <div className="standardtitlebar800" style={{ border: "0px solid yellow " }}>
                {renderTitleBarTable()}
              </div>
            </div>
            <div className="tableview">
              <div className="standardtitlebar320" style={{ border: "0px solid yellow " }}>
                {renderTitleBarPhone()}
              </div>
            </div> */}

            {overActiveLimitMsg !== null && (
              <div className="standardtitlebar320"><b>{overActiveLimitMsg}</b></div>

            )}


            <div style={{ display: isVisible ? "block" : "block" }}>



              {showFilters && (

                <div className="standardtitlebar800">
                  <div className="button-grid">
                    <button className="navbutton4"
                      onClick={() => handleSort("owner")}>
                      Name
                    </button>
                    <button className="navbutton4"
                      onClick={() => handleSort("unit")}>
                      Unit
                    </button>
                    <button className="navbutton4 "
                      onClick={() => handleSort("ownertype")}>
                      Type
                    </button>
                    <button className="navbutton4"
                      onClick={() => handleSort("plate")}>
                      Plate
                    </button>
                    <button className="navbutton4 "
                      onClick={() => handleSort("enddate")}>
                      Checkout
                    </button>
                    <button className="navbutton4 "
                      onClick={() => handleSort("active")}>
                      Active
                    </button>
                     <button className="navbutton4 "
                      onClick={() => handleSort("handicapped")}>
                      HC
                    </button>
                  </div>
                </div>
              )}

            </div>
            {/* <div className="standardtitlebar2">
              <span><b>Vehicle List</b></span>

            </div> */}





            {vehiclesError && (
              <div className="displayerror">
                <p><strong>Error:</strong> {vehiclesError}</p>


              </div>
            )}

          </div>
        </div>

        <div className="page-content">
          {vehiclesLoading ? (
            <div className="ajaxloading">
              <p style={{ color: "#666" }}>Loading vehicles...</p>
            </div>
          ) : showVehiclesTable ? (
            <VehiclesTableUpdate
              vehicles={filteredVehicles}
              role={role}
              sortColumn={sortColumn}
              sortDirection={sortDirection}
              handleSort={handleSort}
              handleDetailsClick={handleDetailsClick}
              handlePaymentClick={handlePaymentClick}
              getVehicleActiveStatusBoolean={getVehicleActiveStatusBoolean}
              utcDateOnly={utcDateOnly}
              handleMakeInactive={handleMakeInactive}
            />
          ) : filteredVehicles.length > 0 ? (
            <div className="grid-flex-container">
              <VehiclesGridPhone
                vehicles={filteredVehicles}
                role={role}
                handleDetailsClick={handleDetailsClick}
                handlePaymentClick={handlePaymentClick}
                getVehicleActiveStatusBoolean={getVehicleActiveStatusBoolean}
                utcDateOnly={utcDateOnly}
                handleMakeInactive={handleMakeInactive}
              />
            </div>
          ) : (
            <div className="noresultsfound">
              <p style={{ color: "#666", fontWeight: "bold", textAlign: "center" }}>
                {unitQuery && loggedInUser?.role === "admin" ? "No matching units found." : "No vehicles found."}
              </p>
            </div>
          )}
        </div>
      </div>
     {showViolations && (
        <div className="violation-accordian-container">
          <div style={{ display: 'flex', width: "95%", justifyContent: "space-between" }}>
          <div className="header-title" style={{ marginLeft: "10px" }}>Violations</div>
          <div onClick={handleShowViolations} className="close-button" >
            <FontAwesomeIcon
              icon={faXmark}
            />
          </div>
          </div>
          <ViolationsAccordion hoaId={hoaId} initialPlate={plateSearch} />
        </div>
     )}


      <ModalAlert
        isOpen={modal.isOpen}
        type={modal.type}
        title={modal.title}
        message={modal.message}
        confirmText={modal.confirmText}
        cancelText={modal.cancelText}
        onConfirm={modal.onConfirm}
        onCancel={modal.onCancel}
      />
    </div>
  );
}

// selectstyle={{
//               padding: "8px 12px",
//               borderRadius: "4px",
//               border: "1px solid #ccc",
//               fontSize: "14px",
//               cursor: "pointer"
//             }}

// onMouseEnter={(e) => e.target.style.backgroundColor = "#388e3c"}
// onMouseLeave={(e) => e.target.style.backgroundColor = "#4caf50"}

// style={{ padding: "8px 16px"}}
// style={{
//   padding: "8px 16px",
//   fontSize: "14px",
//   backgroundColor: "#4caf50",
//   color: "white",
//   border: "none",
//   borderRadius: "4px",
//   cursor: "pointer",
//   fontWeight: "bold",
//   transition: "background-color 0.3s ease"
// }}
