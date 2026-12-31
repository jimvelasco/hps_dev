import React, { useEffect, useState } from "react";
import { useParams, useNavigate, useLocation } from "react-router-dom";
import axios from "../services/api";
import { useHoa } from "../context/HoaContext";
import { useLoggedInUser } from "../hooks/useLoggedInUser";

import DashboardNavbar from "../components/DashboardNavbar";
import ModalAlert from "../components/ModalAlert";
import { utcDateOnly, okToAddUnitVehicle,getVehicleActiveStatusBoolean } from "../utils/vehicleHelpers";
import { getHoaContactPhoneNumber } from "../utils/hoaHelpers";

import { getAWSResource } from "../utils/awsHelper";
//import PlateLookup from "../components/PlateLookup";

import mongoose from "mongoose";

const formatLocalDate = (date) => `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;

const getYesterdayDateString = () => {
  const yesterday = new Date();
  yesterday.setDate(yesterday.getDate() - 1);
  return formatLocalDate(yesterday);
};

export default function VehicleDetails() {
  const ObjectId = mongoose.Schema.Types.ObjectId;
  const { hoaId, which, vehicleId } = useParams();
  // vehicleId could be either the id of the vehicle if which is modify.
  // or it could be the unitnumber if which is create.
  //console.log("VehicleDetails.jsx params:", { hoaId, which, vehicleId });
  const navigate = useNavigate();
  const isModifyMode = which === "modify";
  const [vehicle, setVehicle] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [formSubmitting, setFormSubmitting] = useState(false);
  const { user: loggedInUser, loading: userLoading, clearLoggedInUser } = useLoggedInUser();
  const [todayString, setTodayString] = useState("")
  const [localeTimeInteger] = useState(() => {
    const now = new Date();
    return now.getHours() * 100 + now.getMinutes();
  });
  const location = useLocation();

  useEffect(() => {
   // console.log("VehicleDetails local time:", localeTimeInteger);
  }, [localeTimeInteger]);

  const { nonownerType, unitNumber, role, vehicles, ownerOfUnit, vehid, unit, carownertype,
    createdfrom, pincodeValue, pincodeAction } = location.state || {};



  let maxactiveallowed = unit.parking_allowed_owner;
  let maxdayuse = unit.daypasses_allowed_owner;
  if (localStorage.getItem('logonType') === 'tenant') {
   // maxactiveallowed = unit.parking_allowed_tenant;
    maxdayuse = unit.daypasses_allowed_tenant

  }

//  console.log('maxactiveallowed', maxactiveallowed)
//  console.log('maxdayuse', maxdayuse)



  // const vehicleOwnerTypeAry = unit?.day_use_only === 1
  //   ? ['visitor', 'contractor']
  //   : ['owner', 'family', 'friend', 'visitor', 'contractor'];

  // const vehicleOwnerTypeAry = unit?.day_use_only === 1 || pincodeAction === 'daypass'
  //   ? ['visitor', 'contractor','dayuseonly']
  //   : ['owner', 'family', 'friend', 'tenant', 'visitor', 'contractor','dayuseonly','multiday'];

  // const vehicleOwnerTypeAry = unit?.day_use_only === 1 || pincodeAction === 'daypass'
  //   ? [
  //       { value: 'visitor', label: 'Visitor' },
  //       { value: 'contractor', label: 'Contractor' },
  //       { value: 'dayuseonly', label: 'Day Use Only' }
  //     ]
  //   : [
  //       { value: 'owner', label: 'Owner' },
  //       { value: 'family', label: 'Family' },
  //       { value: 'friend', label: 'Friend' },
  //       { value: 'tenant', label: 'Tenant' },
  //       { value: 'dayuseonly', label: 'Day Use Only' },
  //       { value: 'multiday', label: 'Multi Day' }
  //     ];


  // const vehicleOwnerTypeAry = unit?.day_use_only === 1 || pincodeAction === 'daypass'
  // const vehicleOwnerTypeAry = unit?.day_use_only === 1
  // ? [
  //   { value: 'dayuseonly', label: 'Day Pass' }
  // ]
  // : loggedInUser?.role === 'rentalmanagerxx'
  //   ? [
  //     { value: 'rentalmanager', label: 'Rental Manager' }
  //   ]
  //   : [
  //     { value: 'owner', label: 'Owner' },
  //     { value: 'family', label: 'Family' },
  //     { value: 'friend', label: 'Friend' },
  //     // { value: 'rentalmanager', label: 'Rental Manager' },
  //     // { value: 'multiday', label: 'Multi Day' },
  //     // { value: 'dayuseonly', label: 'Day Pass' },
  //     { value: 'tenant', label: 'Tenant' },
  //     { value: 'multiday', label: 'Contractor' }
  //   ];

  // const vehicleOwnerTypeAry = unit?.day_use_only === 1
  //   ? [
  //     { value: 'dayuseonly', label: 'Day Pass' }
  //   ]
  //   : [
  //     { value: 'owner', label: 'Owner' },
  //     { value: 'family', label: 'Family' },
  //     { value: 'friend', label: 'Friend' },
  //     { value: 'tenant', label: 'Tenant' },
  //     { value: 'multiday', label: 'Contractor' }
  //   ];

  const { hoa, loading: hoaLoading, error: hoaError, fetchHoaById } = useHoa();
  const logonType = localStorage.getItem('logonType');
  const vehicleOwnerTypeAry = unit?.day_use_only === 1
    ? [{ value: 'dayuseonly', label: 'Day Pass' }]
    : logonType === 'tenant'
      ? [
        // { value: 'friend', label: 'Friend' },
        // { value: 'family', label: 'Family' },
        { value: 'tenant', label: 'Tenant' }

      ]
      : logonType === 'owner'
        ? hoa?.parking_types_array
        // [
        //   { value: 'owner', label: 'Owner' },
        //   { value: 'friend', label: 'Friend/Family' },
        //   { value: 'tenant', label: 'Tenant' },
        //   { value: 'dayuseonly', label: 'Day Pass' }
        // ]
        : logonType === 'rentalmanager'
          ? [{ value: 'owner', label: 'Owner' }]
          : hoa?.parking_types_array ?? [];






  // const renterOwnerTypeAry = [
  //     { value: 'multiday', label: 'Multiple Days' },
  //     { value: 'dayuseonly', label: 'Day Pass' }
  //   ];
  const renterOwnerTypeAry = [
    { value: 'dayuseonly', label: 'Day Pass' }
  ];


  //console.log('VD LOCATION STATE',location.state);



  // 
  const selectedOwnerType = carownertype;

  //console.log('VD selectedOwnerType',selectedOwnerType)



  const [userIdForUnit, setUserIdForUnit] = useState();
  const [unitOwner, setUnitOwner] = useState();
  const [stateUnit, setStateUnit] = useState();
  const [disableInDateField, setDisableInDateField] = useState(false)
  const [disableOutDateField, setDisableOutDateField] = useState(false)
  const [termsAcknowledged, setTermsAcknowledged] = useState(false);
  const [createdByType, setCreatedByType] = useState("owner");

  const [isDayUseVehicle, setIsDayUseVehicle] = useState(false);

  const [modal, setModal] = useState({ isOpen: false, type: "alert", title: "", message: "", onConfirm: null, onCancel: null });
  const [isPlateLookupOpen, setIsPlateLookupOpen] = useState(false);

  //const phonetocall = useHoaContactPhoneNumber("pm_renter");
  const phonetocall = ""; //getHoaContactPhoneNumber(hoa, "pm_renter");




  // const handlePlateDetected = (data) => {
  //   // Mapping from Plate Recognizer vehicle types to our options
  //   console.log('handlePlateDetected jjv data:', data);
  //   const typeMapping = {
  //     'sedan': 'Car',
  //     'suv': 'Car',
  //     'van': 'Car',
  //     'pickup': 'Truck',
  //     'truck': 'Truck',
  //     'bus': 'Other',
  //     'motorcycle': 'Motorcyle',
  //     'rv': 'RV'
  //   };

  //   setFormData(prev => ({
  //     ...prev,
  //     plate: data.plate || prev.plate,
  //     make: data.make ? (data.make.charAt(0).toUpperCase() + data.make.slice(1)) : prev.make,
  //     model: data.model ? (data.model.charAt(0).toUpperCase() + data.model.slice(1)) : prev.model,
  //     vehicle_type: typeMapping[data.type?.toLowerCase()] || (data.type ? 'Other' : prev.vehicle_type)
  //   }));
  // };

  const defaultDayUseOnly = createdfrom === 'rentervehicles'
    ? unit?.day_use_only === 1 || nonownerType === 'dayuseonly' ? 1 : 0
    : createdfrom === 'ownervehicles' && (unit?.day_use_only === 1) ? 1 : 0;




  const [formData, setFormData] = useState({
    carowner_fname: "",
    carowner_lname: "",
    carownerphone: "",
    make: "",
    model: "",
    color: "",
    year: "",
    vehicle_type: "Car",
    plate: "",
    plate_state: "",
    unitnumber: unitNumber || "",
    carownertype: carownertype,
    pin_code_value: pincodeValue,
    pin_code_action: pincodeAction,
    day_use_only: defaultDayUseOnly,
    handicapped: 0,
    multiday: 0,
    startdate: formatLocalDate(new Date()),
    enddate: formatLocalDate(new Date())
  });

  useEffect(() => {

    let daysplus = 0;

    //  console.log('WE GOT HERE', carownertype)

    if (createdfrom === "rentervehicles") {
      setCreatedByType("other");
    }
    // if (createdfrom === 'rentervehicles' && carownertype === 'visitor') {
    //   daysplus = 0;
    //   setDisableInDateField(true);
    //   setDisableOutDateField(true)
    // }
    // if (createdfrom === 'rentervehicles' && carownertype === 'contractor') {
    //   daysplus = 0;
    //   setDisableInDateField(true);
    //   setDisableOutDateField(false)
    // }
    if (createdfrom === 'rentervehicles' && carownertype === 'dayuseonly'  ) {
      daysplus = 0;
      setDisableInDateField(true);
      setDisableOutDateField(true)
    }
    // if (createdfrom === 'rentervehicles' && carownertype === 'multiday') {
    //   daysplus = 0;
    //   setDisableInDateField(true);
    //   setDisableOutDateField(false)
    // }
    if (createdfrom === 'rentervehicles' && carownertype === 'renter') {
   //   console.log('we should be setting fields')
      daysplus = 3;
      setDisableInDateField(true);
      setDisableOutDateField(false)
    }
    if (createdfrom === 'ownervehicles') {
      daysplus = 3;
      setDisableInDateField(false);
      setDisableOutDateField(false)
    }
    if (createdfrom === 'ownervehicles' && carownertype === 'tenant') {
      daysplus = 3;
      setDisableInDateField(false);
      setDisableOutDateField(false)
    }
    if (createdfrom === 'ownervehicles' && carownertype === 'dayuseonly') {
      daysplus = -1;
      setDisableInDateField(true);
      setDisableOutDateField(true)
    }

    const edate = new Date();
    edate.setDate(edate.getDate() + daysplus);


    //   console.log("VEHICLE DETAILS LOCATION STATE IS ", location.state);
    // console.log('vehicles passed into vehicle details state var vehicles ',vehicles)





    if (hoa && !isModifyMode) {
      let dmode = hoa.use_demo_mode;
      // console.log('dmode:', dmode);
      if (dmode === 1) {
        setFormData({
          carowner_fname: "Mary",
          carowner_lname: "Smith",
          carownerphone: "707-123-5569",
          make: "Lincoln",
          model: "Navigator",
          color: "Green",
          year: "2020",
          vehicle_type: "Car",
          plate: "",
          plate_state: "CO",
          company: "",
          unitnumber: unitNumber,
          carownertype: selectedOwnerType,
          pin_code_value: pincodeValue,
          pin_code_action: pincodeAction,
          day_use_only: defaultDayUseOnly,
          handicapped: 0,
          multiday: 0,
          startdate: formatLocalDate(new Date()),
          enddate: formatLocalDate(edate),

        }
        )
        // if (nonownerType === 'dayuseonly') {
        //   setDisableInDateField(true)
        //   setDisableOutDateField(true)
        // } else {
        //   setDisableInDateField(false)
        //   setDisableOutDateField(false)
        // }

      }
      if (dmode === 0) {
        setFormData({
          carowner_fname: "",
          carowner_lname: "",
          carownerphone: "",
          make: "",
          model: "",
          color: "",
          year: "",
          vehicle_type: "Car",
          plate: "",
          plate_state: "",
          company: "",
          unitnumber: unitNumber,
          carownertype: selectedOwnerType,
          pin_code_value: pincodeValue,
          pin_code_action: pincodeAction,
          day_use_only: defaultDayUseOnly,
          handicapped: 0,
          multiday: 0,
          startdate: formatLocalDate(new Date()),
          enddate: formatLocalDate(edate),
        }
        )
        // if (nonownerType === 'dayuseonly') {
        //   setDisableInDateField(true)
        //   setDisableOutDateField(true)
        // } else {
        //   setDisableInDateField(false)
        //   setDisableOutDateField(false)
        // }
      }
    }
  }, [hoaId]);




  useEffect(() => {
    const storedTermsAcknowledged = sessionStorage.getItem("termsAcknowledged");
    if (storedTermsAcknowledged === "true") {
      setTermsAcknowledged(true);
    }

  }, []);

  useEffect(() => {

    setUserIdForUnit(ownerOfUnit._id);
    setUnitOwner(ownerOfUnit);
    setStateUnit(unit);
  }, [hoaId, unitNumber, formData.unitnumber, isModifyMode]);



  useEffect(() => {
    //  if (userLoading) {return}
    const fetchVehicle = async () => {
      try {
        setLoading(true);
        const qry = `/vehicles/id/${vehid}`;
        // console.log("VehicleDetails.jsx qry:", qry);
        const response = await axios.get(qry);
        //   console.log('about to set vehicle', response.data)
        const theVehicle = response.data;
        setVehicle(response.data);


        let sd = response.data.startdate;
        let ed = response.data.enddate;


        // if (createdfrom === 'rentervehicles' && (theVehicle.carownertype === 'dayuseonly' && theVehicle.createdbytype === 'other')) {
        //   // sd = theVehicle.startdate;
        //   // ed = theVehicle.enddate;
        //   sd = formatLocalDate(new Date());
        //   ed = formatLocalDate(new Date());

        //   setDisableInDateField(true)
        //   setDisableOutDateField(true)
        // }

         //   console.log('unit',unit);
         //    console.log('createdfrom',createdfrom);


        if (createdfrom === 'ownervehicles' && (theVehicle.carownertype === 'dayuseonly')) {
       //   console.log('ownervehicles dayuseonly')
          const edate = new Date();
          edate.setDate(edate.getDate() - 0);
          sd = formatLocalDate(edate);
          ed = formatLocalDate(edate);
          //  sd = theVehicle.startdate;
          //  ed = theVehicle.enddate;
          setDisableInDateField(true)
          setDisableOutDateField(true)
        }
        // if (createdfrom === 'ownervehicles' && (theVehicle.carownertype === 'multiday')) {
        //   // const edate = new Date();
        //   // edate.setDate(edate.getDate() - 1);
        //   // sd = formatLocalDate(edate);
        //   // ed = formatLocalDate(edate);
        //   sd = theVehicle.startdate;
        //   ed = theVehicle.enddate;
        //   setDisableInDateField(false)
        //   setDisableOutDateField(false)
        // }
        if (createdfrom === 'ownervehicles' && (theVehicle.carownertype === 'tenant') ) {
        //  console.log('ownervehicles tenant')
          let senabled = true;
          let eenabled = false;
          let ltype = localStorage.getItem('logonType');
          if (ltype === 'owner') {
            senabled = false;
            eenabled = false;
          }
        //   const edate = new Date();
        //   edate.setDate(edate.getDate() - 1);
        //   sd = formatLocalDate(edate);
        //   ed = formatLocalDate(edate);
        // } else {
           sd = theVehicle.startdate;
           ed = theVehicle.enddate;
        // }
          setDisableInDateField(senabled)
          setDisableOutDateField(eenabled)
        }
        if (createdfrom === 'rentervehicles' && (theVehicle.carownertype === 'dayuseonly' || unit.day_use_only === 1 )) {
        //  console.log('rentervehicles dayuseonly')
          //  console.log('we are from rentervehicles clicked on a multiday');
          sd = formatLocalDate(new Date());
          ed = formatLocalDate(new Date());
          setDisableInDateField(true)
          setDisableOutDateField(true)
        }

         if (createdfrom === 'ownervehicles' && (theVehicle.carownertype === 'dayuseonly' || unit.day_use_only === 1 )) {
        //  console.log('rentervehicles dayuseonly')
          //  console.log('we are from rentervehicles clicked on a multiday');
          sd = formatLocalDate(new Date());
          ed = formatLocalDate(new Date());
          setDisableInDateField(false)
          setDisableOutDateField(false)
        }
         if (createdfrom === 'ownervehicles' && theVehicle.carownertype !== 'dayuseonly' &&  unit.day_use_only !== 1) {
        //  console.log('rentervehicles dayuseonly')
          //  console.log('we are from rentervehicles clicked on a multiday');
          sd =  theVehicle.startdate; //formatLocalDate(new Date());
          ed = theVehicle.enddate;
          setDisableInDateField(false)
          setDisableOutDateField(false)
        }
        // if (createdfrom === 'rentervehicles' && (theVehicle.multiday === 1)) {
        //   console.log('rentervehicles theVehicle.multiday === 1')
        //   sd = theVehicle.startdate;
        //   ed = theVehicle.enddate;
        //   setDisableInDateField(true)
        //   setDisableOutDateField(false)
        // }
        // if (createdfrom === 'ownervehicles' && (theVehicle.multiday === 1)) {
        //   console.log('ownervehicles theVehicle.multiday === 1')
        //   sd = theVehicle.startdate;
        //   ed = theVehicle.enddate;
        //   setDisableInDateField(false)
        //   setDisableOutDateField(false)
        // }
        if (createdfrom === 'rentervehicles' && (theVehicle.carownertype === 'renter')) {
          //       console.log('rentervehicles renter')
          let datePlus = 3;
          let enableend = false;
          let todaystr = formatLocalDate(new Date());
          if (theVehicle.enddate === todaystr) {
            datePlus = 0;
            enableend = true

          }
          const edate = new Date();
          edate.setDate(edate.getDate() + datePlus);

          sd = formatLocalDate(new Date());
          ed = formatLocalDate(edate);
          setDisableInDateField(true)
          setDisableOutDateField(enableend)
        }

        //  if (createdfrom === 'ownervehicles' && (theVehicle.carownertype === 'tenant')) {
        //   sd = theVehicle.startdate;
        //   ed = theVehicle.enddate;
        //   setDisableInDateField(true)
        //   setDisableOutDateField(true)
        // }

       // console.log('setting default dates');
        // if (createdfrom === 'rentervehicles' && (theVehicle.carownertype === 'multiday')) {
        //   //  console.log('we are from rentervehicles clicked on a multiday');
        //   //  sd = formatLocalDate(new Date());
        //   const edate = new Date();
        //   edate.setDate(edate.getDate() + 3);
        //   //  sd = theVehicle.startdate;
        //   sd = formatLocalDate(new Date());
        //   // ed = formatLocalDate(new Date());
        //   ed = formatLocalDate(edate);
        //   // ed = theVehicle.enddate;
        //   setDisableInDateField(false)
        //   setDisableOutDateField(false)
        // }


        setFormData({
          // ownerid: oid || null,
          carowner_fname: response.data.carowner_fname || "fname",
          carowner_lname: response.data.carowner_lname || "lname",
          carownerphone: response.data.carownerphone || "phone",
          unitnumber: response.data.unitnumber || "un",
          carownertype: response.data.carownertype || "cot",
          createdbytype: response.data.createdbytype || "cbt",
          make: response.data.make || "",
          model: response.data.model || "",
          color: response.data.color || "",
          year: response.data.year || "",
          vehicle_type: response.data.vehicle_type || "",
          plate: response.data.plate || "",
          company: response.data.company || "",
          plate_state: response.data.plate_state || "",
          startdate: sd,
          enddate: ed,
          requires_payment: response.data.requires_payment || 0,
          day_use_only: response.data.day_use_only ?? 0,
          handicapped: response.data.handicapped ?? 0,
          multiday: response.data.multiday ?? 0,
          pin_code_value: pincodeValue,
          pin_code_action: pincodeAction,
        });

        if (response.data.day_use_only === 1) {
          setIsDayUseVehicle(true)
          //  console.log('IS DAY USE IS TRUE')
        } else {
          setIsDayUseVehicle(false)
          //  console.log('IS DAY USE IS FALSE')
        }
        //    console.log("VehicleDetails.jsx populated from useEffect formData:", formData);

        setError(null);
      } catch (err) {
        setError(err.message || "Failed to load vehicle details");
      } finally {
        setLoading(false);
      }
    };

    if (isModifyMode && vehid) {
      //   console.log('we are fetching vehicle')
      fetchVehicle();
    } else if (!isModifyMode) {
      setLoading(false);
    }
  }, [isModifyMode, vehid]);

  // will not run unless new vehid and in modify mode







  const handleBackClick = () => {
    // console.log('back clicked in Vehicle Details')
    // navigate(`/${hoaId}/ownervehicles`);
    navigate(-1);
  };
  const handleMakeDatesInactive = () => {
    const date = getYesterdayDateString();
    setFormData(prev => ({
      ...prev,
      startdate: date,
      enddate: date
    }));
  };

  const handleFormChange = (e) => {
    const { name, value, type, checked } = e.target;
  //  console.log(`Form change - Name: ${name}, Value: ${value}, Type: ${type}, Checked: ${checked}`);
    let dateUpdates = {};
    let daysplus = 0;

    if (name === 'carownertype' && value === 'dayuseonly') {
      const edate = new Date();
      edate.setDate(edate.getDate() - 0);
      const date = formatLocalDate(edate);
      dateUpdates = { startdate: date, enddate: date };
      let enabled = true;
      if (createdfrom === 'ownervehicles') enabled = false
      setDisableInDateField(enabled)
      setDisableOutDateField(enabled)
    }
    if (name === 'carownertype' && value !== 'dayuseonly') {
      daysplus = 3;
      let sdate = new Date();
      sdate = formatLocalDate(sdate)
      let edate = new Date();
      edate.setDate(edate.getDate() + daysplus);
      edate = formatLocalDate(edate);
      dateUpdates = { startdate: sdate, enddate: edate };
      setDisableInDateField(false)
      setDisableOutDateField(false)
    }

    // if (createdfrom === 'ownervehicles' && name === 'carownertype' && value === 'tenant') {
    //   const edate = new Date();
    //   edate.setDate(edate.getDate() - 1);
    //   const date = formatLocalDate(edate);
    //   dateUpdates = { startdate: date, enddate: date };
    //   setDisableInDateField(false)
    //   setDisableOutDateField(false)
    // }
    //  if (createdfrom === 'ownervehicles' && name === 'carownertype' && value !== 'tenant') {
    //   daysplus = 3;
    //   let sdate = new Date();
    //   sdate = formatLocalDate(sdate)
    //   let edate = new Date();
    //   edate.setDate(edate.getDate() + daysplus);
    //   edate = formatLocalDate(edate);
    //   dateUpdates = { startdate: sdate, enddate: edate };
    //   setDisableInDateField(false)
    //   setDisableOutDateField(false)
    // }



    setFormData(prev => ({
      ...prev,
      [name]: type === "checkbox" ? (checked ? 1 : 0) : value,
      ...(name === "carownertype" && { day_use_only: value === "dayuseonly" || value === "multiday" ? 1 : 0 }),
      ...dateUpdates
    }));
  };

  const handleTermsAcknowledged = (e) => {
    const checked = e.target.checked;
    setTermsAcknowledged(checked);
    sessionStorage.setItem("termsAcknowledged", checked);
  };





  const handleDeleteClick = () => {
    //   console.log('delete button clicked');
    setModal({
      isOpen: true,
      type: "confirm",
      title: "Delete Vehicle",
      message: "Are you sure you want to delete this vehicle? This action cannot be undone.",
      confirmText: "Delete",
      cancelText: "Cancel",
      onConfirm: async () => {
        setModal(prev => ({ ...prev, isOpen: false }));
        setFormSubmitting(true);
        try {
          const response = await axios.delete(`/vehicles/${vehid}`);

          if (response.status === 200) {
            setModal({
              isOpen: true,
              type: "alert",
              title: "Success",
              message: "Vehicle deleted successfully!",
              confirmText: "OK",
              onConfirm: () => {
                setModal(prev => ({ ...prev, isOpen: false }));
                navigate(-1);
              }
            });
          }
        } catch (err) {
          setModal({
            isOpen: true,
            type: "alert",
            title: "Error",
            message: `Error deleting vehicle: ${err.response?.data?.message || err.message}`,
            confirmText: "OK",
            onConfirm: () => setModal(prev => ({ ...prev, isOpen: false }))
          });
        } finally {
          setFormSubmitting(false);
        }
      },
      onCancel: () => setModal(prev => ({ ...prev, isOpen: false }))
    });
  };




  const handleFormSubmit = async (e) => {
    e.preventDefault();
    // if (showFailureMessage() === null) {
    //     return;
    // };

    const todayUTC = new Date(); // "2025-12-03"
    const todayStr = formatLocalDate(todayUTC);
    // showFailureMessage();

    if (!isModifyMode && createdfrom === "rentervehicles" && (!pincodeValue || typeof pincodeAction !== "string")) {
      setModal({
        isOpen: true,
        type: "alert",
        title: "Validation Error",
        message: "PIN information is unavailable. Please log in again.",
        confirmText: "OK",
        onConfirm: () => setModal(prev => ({ ...prev, isOpen: false }))
      });
      return;
    }

    const requiredFields = [
      "carowner_fname",
      "carowner_lname",
      "carownerphone",
      "carownertype",
      "make",
      "plate",
      "plate_state",
      "unitnumber"
    ];

    const missingFields = requiredFields.filter(field => !formData[field]);

    if (missingFields.length > 0) {
      setModal({
        isOpen: true,
        type: "alert",
        title: "Validation Error",
        message: `Please fill in the following required fields: ${missingFields.join(", ")}`,
        confirmText: "OK",
        onConfirm: () => {
          setModal(prev => ({ ...prev, isOpen: false }))
        }
      });
      return;
    }

    const datemsg = <>Check In: {formData.startdate}<br />is after <br />Check Out: {formData.enddate}</>;

    //   console.log('VD form data is ',formData);

    if (formData.enddate < formData.startdate) {
      setModal({
        isOpen: true,
        type: "alert",
        title: "Validation Error",
        message: datemsg,
        confirmText: "OK",
        onConfirm: () => {
          setModal(prev => ({ ...prev, isOpen: false }))
        }
      });
      return;
    }
    // JJVFIX sdate > today 
    if (formData.startdate > formatLocalDate(new Date())) {
      setModal({
        isOpen: true,
        type: "alert",
        title: "Validation Error",
        message: <>Checkin date cannot be <br /> later that today <br />{formatLocalDate(new Date())}</>,
        confirmText: "OK",
        onConfirm: () => {
          setModal(prev => ({ ...prev, isOpen: false }))
        }
      });
      return;
    }


    const tomorrowdate = new Date();
    tomorrowdate.setDate(tomorrowdate.getDate() + 1);
    const tomorrow = formatLocalDate(tomorrowdate);
   console.log('tomorrow pincodeaction',tomorrow,pincodeAction);
    if (formData.enddate < tomorrow && createdfrom === 'rentervehicles' && stateUnit.day_use_only !== 1 && pincodeAction !== 'dayuseonly') {
      setModal({
        isOpen: true,
        type: "alert",
        title: "Validation Error",
        message: <>Checkout date must be  <br /> greater that today <br /> {formatLocalDate(new Date())}</>,
        confirmText: "OK",
        onConfirm: () => {
          setModal(prev => ({ ...prev, isOpen: false }))
        }
      });
      return;
    }





    // const renterFreeParking = ownerOfUnit?.renter_free_parking || 0;
    // const ownerFreeParking = ownerOfUnit?.owner_free_parking || 0;


    let oktoaddobj = { oktoadd: false, activecount: 0 };
    oktoaddobj = okToAddUnitVehicle(formData, vehicles, unitOwner, vehid, stateUnit, createdfrom, pincodeAction);

   //   console.log('VEHICLE DETAILS oktoaddobj formData', formData);
    let rpflag = 0;
    let msg = "";
    //console.log('phonetocall',phonetocall)

    if (createdfrom === 'ownervehicles' || createdfrom === 'rentervehicles') {
      // not used anywhere
      if (oktoaddobj.msgType === 1) {
        msg = (<>You are not allowed to have more<br />parking than allowed  {maxactiveallowed}. <br />
          Please deactivate another vehicle before activating this one.<br />
          If issues, first adjust your registrations or <br /> contact HOA Management.</>);
      }

      // message when trying to add third vehicle from form
      if (oktoaddobj.msgType === 2) {
        if (createdfrom === 'rentervehicles') {
          maxactiveallowed = stateUnit.parking_allowed_renter
        }
        msg = (<>You are not allowed to have more<br />parking than allowed<br />  {maxactiveallowed} <br />
          If issues, adjust your registrations or <br /> contact HOA Management. <br />{phonetocall}</>);
      }
      if (oktoaddobj.msgType === 22) {
        let maxactiveallowed_dp = 0;
        if (createdfrom === 'rentervehicles') {
          maxactiveallowed_dp = stateUnit.daypasses_allowed_owner;
        }
        msg = (<>You are not allowed to have more<br />parking than allowed<br />  {maxactiveallowed_dp} <br />
          If issues, adjust your registrations or <br /> contact HOA Management. <br />{phonetocall}</>);
      }
      // owner vehicles tried to add a daypass record when one already exists
      if (oktoaddobj.msgType === 3) {
        msg = (<>Day Pass limit reached. <br />
          You are allowed {maxdayuse} Day Passes.<br />Contact Admin to increase<br /> allowed Day Pass count.</>);
      }
      // if (oktoaddobj.msgType === 5) {
      //   msg = (<>Multi Day and Day Use limit exceded. <br />
      //     You are allowed 2 Day Passes templates</>);
      // }
      // renter in unit when adding a new vehicle
      if (oktoaddobj.msgType === 6) {
        msg = (<>There may be a Renter in the unit.<br />If issues, first contact your rental manager <br />or HOA Management {phonetocall}</>);
      }
      
      if (oktoaddobj.msgType === 8) {
        msg = (<>There may be a Tenant in the unit.<br />If issues, first contact the Owner  <br />or HOA Management {phonetocall}</>);
      }
      if (oktoaddobj.msgType === 7) {
        msg = (<>Owner's can only have one tenant</>);
      }
       if (oktoaddobj.msgType === 10) {
        msg = (<>The Day Pass <br />Start Date and End Date<br /> must be the same.</>);
      }
       if (oktoaddobj.msgType === 11) {
        msg = (<>There may be an Owner in the unit.<br />If issues, first contact your rental manager <br />or HOA Management.</>);
      }
       if (oktoaddobj.msgType === 12) {
        msg = (<>There is an Owner in the unit.<br />If issues, first contact your HOA Management.</>);
      }
       if (oktoaddobj.msgType === 13) {
        msg = (<>There may be an Owner in the unit.<br />If issues, first contact your rental manager <br />or HOA Management.</>);
      }
        if (oktoaddobj.msgType === 14) {
        msg = (<>The Owner may only have<br /> {maxactiveallowed} <br /> Tenant vehicle templates.<br /> If issues, please contact your Owner <br />or HOA Management.</>);
      }
      if (oktoaddobj.msgType === 16) {
        msg = (<>The Owner may only have<br /> {unit.parking_allowed_tenant} <br /> Tenant vehicle templates.<br /> If issues, please contact your Owner <br />or HOA Management.</>);
      }
       if (oktoaddobj.msgType === 15) {
        msg = (<>There may be an Owner <br />or Tenant in the unit.<br />If issues, first contact your rental manager <br />or HOA Management.</>);
      }

    }

    //   if (role === 'owner') {
    //      oktoaddobj = okToActivateOwnerVehicle(formData, vehicles, role, unitOwner, vehid, stateUnit, createdfrom, pincodeAction);
    if (!oktoaddobj.oktoadd) {
      setModal({
        isOpen: true,
        type: "alert",
        title: "Validation Error",
        message: msg,
        confirmText: "OK",
        onConfirm: () => {
          setModal(prev => ({ ...prev, isOpen: false }))
        }
      });
      return;
    } else {
      rpflag = oktoaddobj.rpflag; //0;
    }


    //   }
    // if (role === 'renter') {
    //   oktoaddobj = okToActivateRenterVehicle(formData, vehicles, role, unitOwner, vehid, stateUnit, createdfrom, pincodeAction);
    //   rpflag = oktoaddobj.rpflag;
    // }




    setFormSubmitting(true);

    let vehcbt = "";
    let vehcot = "";

    let cv = oktoaddobj.currentVehicle;
    if (cv !== null) {
      vehcbt = cv.createdbytype;
      vehcot = cv.carownertype;
    }

    let multidayveh = 0;
    if (formData.enddate > formData.startdate && formData.carownertype === 'dayuseonly') {
     // JJVFIX. do not set multiday multidayveh = 1;
    }

    //console.log('formData is',formData)

    // JJVFIX
    try {
      // Prefer the user associated with the unit, fallback to logged in user (e.g. admin or owner creating for themselves)
      let oid = userIdForUnit || (loggedInUser ? loggedInUser._id : null);
      let cbt = "other";
      if (createdfrom === "ownervehicles") {
        cbt = "owner";
      } else {
        if (vehcbt === "owner") {
          cbt = "owner";
        }
      }

      // if they use a daypass template it goes into the other 
      // bucket and gets zapped and removed from display after day has passed
      if (role === "" && vehcot === 'dayuseonly') {
        // cbt = 'other'
      }

      // isModifyMode is in there in case an admin creates a new record which an admin cannot do at this time


      const vehiclePayload = {
        ...formData,
        hoaid: hoaId,
        ownerid: oid,
        requires_payment: rpflag,
        createdbytype: cbt,
        ...(!isModifyMode || logonType !== 'admin' ? { createdbyrole: logonType } : {}),
        multiday: multidayveh

        // ...(!isModifyMode && {
        //   pin_code_value: createdfrom === "rentervehicles" ? pincodeValue : "",
        //   pin_code_action: createdfrom === "rentervehicles" ? pincodeAction : "standard"
        // })
      };

       //  console.log('VD THE VEHICLE CREATION PAYLOAD IS ',vehiclePayload)

      if (isModifyMode) {
        // console.log('we are modifying a vehicle')
        const response = await axios.put(`/vehicles/${vehid}`, vehiclePayload);

        if (response.status === 200) {
          setModal({
            isOpen: true,
            type: "alert",
            title: "Success",
            message: "Vehicle updated successfully!",
            confirmText: "OK",
            onConfirm: () => {
              setModal(prev => ({ ...prev, isOpen: false }));
              navigate(-1);
            }
          });
        }
      } else {
        //  console.log("Submitting vehiclePayload:", isModifyMode, vehiclePayload);
        const response = await axios.post("/vehicles", vehiclePayload);

        if (response.status === 201) {
          setModal({
            isOpen: true,
            type: "alert",
            title: "Success",
            message: "Vehicle created successfully!",
            confirmText: "OK",
            onConfirm: () => {
              setModal(prev => ({ ...prev, isOpen: false }));
              navigate(-1);
            }
          });
        }
      }
    } catch (err) {
      const errorMessage = err.response?.data?.errors?.[0]?.message ||
        err.response?.data?.message ||
        err.message;

      setModal({
        isOpen: true,
        type: "alert",
        title: "Error",
        message: `Error ${isModifyMode ? "updating" : "creating"} vehicle: ${errorMessage}`,
        confirmText: "OK",
        onConfirm: () => setModal(prev => ({ ...prev, isOpen: false }))
      });
    } finally {
      // console.log('finally block reached');
      setFormSubmitting(false);
    }
  };

  const navButtons = [
    {
      label: "Back",
      onClick: handleBackClick,
      // color: "#2196f3",
      // hoverColor: "#1976d2",
      which: "goback"
    }
  ];

  const pageTitle = isModifyMode ? "Modify Vehicle" : "Create New Vehicle";

  if (loading) {
    return (
      <div style={{ minHeight: "100vh", backgroundColor: "#f5f5f5" }}>
        <DashboardNavbar title={pageTitle} buttons={navButtons} />
        <div className="ajaxloader">
          <p style={{ color: "#666" }}>Loading...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div style={{ minHeight: "100vh", backgroundColor: "#f5f5f5" }}>
        <DashboardNavbar title={pageTitle} buttons={navButtons} />
        <div className="displayerror">
          <p><strong>Error:</strong> {error}</p>
        </div>
      </div>
    );
  }

  let backgroundImage = '';
  if (hoa) {
    backgroundImage = getAWSResource(hoa, 'BI');
  }
  return (
    <div style={{ minHeight: "100vh", backgroundImage: `url('${backgroundImage}')`, backgroundSize: "cover", backgroundPosition: "center", backgroundAttachment: "fixed" }}>
      <DashboardNavbar title={pageTitle} buttons={navButtons} />

      <div className="page-content">
        <div style={{
          backgroundColor: "white",
          padding: "30px",
          borderRadius: "8px",
          boxShadow: "0 2px 8px rgba(0, 0, 0, 0.1)"
        }}>
          <h2 style={{ color: "#333", marginTop: 0, marginBottom: "10px" }}>
            {pageTitle}
          </h2>
          <form onSubmit={handleFormSubmit}>
            <div className="vehicle-details-grid">
              {/* Owner Information */}


              {/* <h3 style={{ color: "#1976d2", margin: "10px" }}>Owner</h3> */}
              <fieldset className="input-group">
                <legend style={{ color: "#1976d2", marginBottom: "5px" }}><b>Owner</b></legend>

                <div style={{ marginBottom: "15px" }}>
                  <label className="input-label">
                    First Name *
                  </label>

                  <input className="standardinput"
                    type="text"
                    name="carowner_fname"
                    value={formData.carowner_fname}
                    onChange={handleFormChange}
                    required
                  />
                </div>

                <div style={{ marginBottom: "15px" }}>
                  <label className="input-label">
                    Last Name *
                  </label>
                  <input className="standardinput"
                    type="text"
                    name="carowner_lname"
                    value={formData.carowner_lname}
                    onChange={handleFormChange}
                    required
                  />
                </div>

                <div style={{ marginBottom: "15px" }}>
                  <label className="input-label">
                    Phone *
                  </label>

                  <input className="standardinput"
                    type="tel"
                    name="carownerphone"
                    value={formData.carownerphone}
                    onChange={handleFormChange}
                    required
                  />
                </div>

                <div style={{ marginBottom: "15px" }}>
                  <label className="input-label">
                    Company
                  </label>
                  <input className="standardinput"
                    type="text"
                    name="company"
                    value={formData.company}
                    onChange={handleFormChange}
                  />


                </div>





                <div style={{ marginBottom: "15px" }}>
                  <label className="input-label">
                    Parking Type
                  </label>





                  {createdfrom === "ownervehicles" && (formData.carownertype === 'dayuseonly' || formData.carownertype === 'renter') && (
                    <div style={{ fontWeight: "normal" }}>
                      <div style={{ marginLeft: "12px", marginTop: "15px" }}>
                        {formData.carownertype === 'dayuseonly' ? 'DAY PASS' : formData.carownertype === 'renter' ? 'RENTER' : formData.carownertype?.toUpperCase()}
                      </div>

                    </div>
                  )
                  }
                   {createdfrom === "rentervehicles" && (formData.carownertype === 'dayuseonly' || formData.carownertype === 'renter') && (
                    <div style={{ fontWeight: "normal" }}>
                      <div style={{ marginLeft: "12px", marginTop: "15px" }}>
                        {formData.carownertype === 'dayuseonly' ? 'DAY PASS' : formData.carownertype === 'renter' ? 'RENTER' : formData.carownertype?.toUpperCase()}
                      </div>

                    </div>
                  )
                  }
                  {createdfrom !== "rentervehicles" && formData.carownertype !== 'dayuseonly' && formData.carownertype !== 'renter' && (
                    <select
                      className="standardselect100"
                      name="carownertype"
                      value={formData.carownertype}
                      onChange={handleFormChange}
                      disabled={isModifyMode || createdfrom === "rentervehicles"}
                    >
                      <option value="" >Select parking type</option>
                      {vehicleOwnerTypeAry.map(type => (
                        <option key={type.value} value={type.value}>
                          {type.label}
                        </option>
                      ))}
                    </select>
                  )}


                  {/* {createdfrom === "ownervehicles" && (
                    <select
                      className="standardselect100"
                      name="carownertype"
                      value={formData.carownertype}
                      onChange={handleFormChange}
                     
                    >
                      <option value="" >Select owner type</option>
                      {vehicleOwnerTypeAry.map(type => (
                        <option key={type.value} value={type.value}>
                          {type.label}
                        </option>
                      ))}
                    </select>
                  )}
                   {createdfrom === "rentervehicles" && (
                    <select
                      className="standardselect100"
                      name="carownertype"
                      value={formData.carownertype}
                      onChange={handleFormChange}
                      // disabled={isModifyMode || createdfrom === "rentervehicles"}
                    >
                     
                      {renterOwnerTypeAry.map(type => (
                        <option key={type.value} value={type.value}>
                          {type.label}
                        </option>
                      ))}
                    </select>
                  )} */}






                </div>


              </fieldset>



              {/* <h3 style={{ color: "#1976d2", margin: "10px" }}>Registration</h3> */}
              <fieldset className="input-group">
                <legend style={{ color: "#1976d2", marginBottom: "5px" }}><b>Registration</b></legend>




                <div style={{ marginBottom: "15px" }}>
                  <label className="input-label">
                    License Plate *
                  </label>


                  <input className="standardinput"
                    type="text"
                    name="plate"
                    value={formData.plate}
                    onChange={handleFormChange}
                    required
                  />

                </div>


                <div style={{ marginBottom: "15px" }}>
                  <label className="input-label">
                    Plate State *
                  </label>

                  <input className="standardinput"
                    type="text"
                    maxLength={2}
                    name="plate_state"
                    value={formData.plate_state}
                    onChange={handleFormChange}
                    placeholder="e.g., CO, CA, TX"
                    required
                  />
                </div>

                <div style={{ marginBottom: "15px" }}>
                  <label className="input-label">
                    Vehicle Type
                  </label>

                  <select className="standardselect100"
                    name="vehicle_type"
                    value={formData.vehicle_type}
                    onChange={handleFormChange}
                  // style={{
                  //   width: "100%",
                  //   padding: "10px",
                  //   borderRadius: "4px",
                  //   border: "1px solid #ccc",
                  //   boxSizing: "border-box"
                  // }}

                  >
                    <option value="">Select Type</option>
                    <option value="Car">Car</option>
                    <option value="Truck">Truck</option>
                    <option value="RV">RV</option>
                    <option value="Motorcyle">Motorcyle</option>
                    <option value="Other">Other</option>
                  </select>
                </div>

                <div style={{ marginBottom: "15px" }}>
                  <label className="input-label">
                    Unit
                  </label>

                  <input className="standardinput"
                    type="text"
                    name="unitnumber"
                    value={formData.unitnumber}
                    onChange={handleFormChange}
                    disabled
                  />
                </div>

              </fieldset>





              {/* License Plate & Status */}
              {/* <h3 style={{ color: "#1976d2", margin: "10px" }}>Vehicle</h3> */}


              <fieldset className="input-group">
                <legend style={{ color: "#1976d2", marginBottom: "5px" }}><b>Vehicle</b></legend>




                <div style={{ marginBottom: "15px" }}>
                  <label className="input-label">
                    Make *
                  </label>

                  <input className="standardinput"
                    type="text"
                    name="make"
                    value={formData.make}
                    onChange={handleFormChange}
                  />
                </div>

                <div style={{ marginBottom: "15px" }}>
                  <label className="input-label">
                    Model
                  </label>

                  <input className="standardinput"
                    type="text"
                    name="model"
                    value={formData.model}
                    onChange={handleFormChange}
                  />
                </div>
                <div style={{ marginBottom: "15px" }}>
                  <label className="input-label">
                    Color
                  </label>

                  <input className="standardinput"
                    type="text"
                    name="color"
                    value={formData.color}
                    onChange={handleFormChange}
                  />
                </div>

                <div style={{ marginBottom: "0px" }}>
                  <label className="input-label">
                    Year
                  </label>

                  <input className="standardinput"
                    type="text"
                    name="year"
                    value={formData.year}
                    onChange={handleFormChange}
                  />
                </div>

              </fieldset>



              {/* Vehicle Information */}

              <fieldset className="input-group">
                <legend style={{ color: "#1976d2", marginBottom: "5px" }}><b>Stay</b></legend>



                <div style={{ marginBottom: "15px" }}>
                  <label className="input-label">
                    Check In
                  </label>

                  <input className="input-date2"
                    type="date"
                    name="startdate"
                    // value={new Date(formData.startdate).toISOString().substring(0, 10)}
                    value={formData.startdate}
                    onChange={handleFormChange}
                    disabled={disableInDateField}
                  />
                </div>



                <div style={{ marginBottom: "15px" }}>
                  <label className="input-label">
                    Check Out
                  </label>
                  <input className="input-date2"
                    type="date"
                    name="enddate"
                    value={formData.enddate}
                    onChange={handleFormChange}
                    disabled={disableOutDateField}
                  />
                </div>

                {/* <div className="button-grid">
                  <button className="btns btn-primary"
                    type="button"
                    onClick={handleBackClick}
                  >
                    Make Inactive
                  </button>
                </div> */}
                

                {/* <div className="unit-checkbox-row">
                  <input
                    type="checkbox"
                    id="vehicle-multiday"
                    name="multiday"
                    checked={formData.multiday === 1}
                    onChange={handleFormChange}
                    style={{ width: "18px", height: "18px", cursor: "pointer" }}


                  />
                  <label className="input-label" htmlFor="vehicle-multiday">Multiple Days</label>
                </div> */}
                {/* {getVehicleActiveStatusBoolean(vehicle) ? (
                  <button className="btns btn-primary"
                    type="button"
                    onClick={handleMakeInactive}
                  >
                    Make Inactive 
                  </button>) : ( */}

                
                {/* {(logonType === 'admin' ||
                  (formData.carownertype !== 'renter' && formData.carownertype !== 'dayuseonly')) && (
                  <button className="btns btn-primary"
                    type="button"
                    onClick={handleMakeDatesInactive}
                    disabled={
                      formData.enddate <= getYesterdayDateString() 
                    }
                  >
                    Make Inactive
                  </button>

                )} */}

                <button className="btns btn-primary"
                  type="button"
                  onClick={handleMakeDatesInactive}
                  disabled={
                    logonType !== 'admin' && (
                      formData.enddate <= getYesterdayDateString() ||
                      formData.carownertype === 'renter' ||
                      formData.carownertype === 'dayuseonly'
                    )
                  }
                >
                  Make Inactive
                </button>

               
                

                <div className="unit-checkbox-row">
                  <input
                    type="checkbox"
                    id="vehicle-handicapped"
                    name="handicapped"
                    checked={formData.handicapped === 1}
                    onChange={handleFormChange}
                    style={{ width: "18px", height: "18px", cursor: "pointer" }}


                  />
                  <label className="input-label" htmlFor="vehicle-handicapped">Handicapped</label>
                </div>

                


                {/* <div style={{ marginBottom: "15px", display: "invisible" }}>
                  <label className="input-label" htmlFor="vehicle-pin-code">
                    PIN Code
                  </label>
                  <input className="standardinput"
                    id="vehicle-pin-code"
                    type="text"
                    value={isModifyMode ? vehicle?.pin_code_value ?? "" : createdfrom === "rentervehicles" ? pincodeValue ?? "" : ""}
                    readOnly
                    disabled
                  />
                </div>

                <div>
                  <label className="input-label" htmlFor="vehicle-pin-action">
                    PIN Code Action
                  </label>
                  <input className="standardinput"
                    id="vehicle-pin-action"
                    type="text"
                    value={isModifyMode ? vehicle?.pin_code_action ?? "" : createdfrom === "rentervehicles" ? pincodeAction ?? "" : "standard"}
                    readOnly
                    disabled
                  />
                </div> */}
              </fieldset>





            </div>

            {/* JJVFIX  check box disabled*/}

            <div style={{ marginTop: "20px" }}>

              {/* <input className="checkboxhide"
                  type="checkbox"
                  id="vehicle-day-use-only"
                  name="day_use_only"
                  checked={formData.day_use_only === 1}
                  onChange={handleFormChange}
                  style={{ width: "18px", height: "18px", cursor: "pointer" }}
                  disabled={true}
                /> */}


              <div className="unit-checkbox-row">
                <input className="checkboxhide"
                  type="checkbox"
                  id="vehicle-day-use-only"
                  name="day_use_only"
                  checked={formData.day_use_only === 1}
                  onChange={handleFormChange}
                  style={{ width: "18px", height: "18px", cursor: "pointer" }}
                  disabled={true}
                />
                {/* <label className="input-label" htmlFor="vehicle-day-use-only">Day Pass</label> */}
              </div>

              <div style={{ marginBottom: "15px", display: "flex", alignItems: "center", gap: "10px" }}>
                <input
                  type="checkbox"
                  id="termsCheckbox"
                  checked={termsAcknowledged}
                  onChange={handleTermsAcknowledged}
                  style={{ width: "18px", height: "18px", cursor: "pointer" }}
                />


                <label htmlFor="termsCheckbox" style={{ margin: 0, cursor: "pointer", color: "#666" }}>
                  I have read and acknowledge the{" "}
                  {role === 'owner' ? (
                    <a href={getAWSResource(hoa, 'OTC')} target="_blank" rel="noopener noreferrer">
                      Terms and Conditions
                    </a>
                  ) : (
                    <a href={getAWSResource(hoa, 'RTC')} target="_blank" rel="noopener noreferrer">
                      Terms and Conditions
                    </a>
                  )}

                </label>

                {/* <a href={getAWSResource(hoa, 'OTC')} target="_blank" rel="noopener noreferrer">
                  View Terms and Conditions directly
                </a> */}

              </div>


              {/* <div style={{ display: "flex", gap: "10px", alignItems: "center" }}>
                <button className="standardsubmitbutton"
                  type="submit"
                  disabled={formSubmitting || !termsAcknowledged}
                >
                  {formSubmitting ? (isModifyMode ? "Updating..." : "Creating...") : (isModifyMode ? "Update" : "Create")}
                </button>
                <button className="standardcancelbutton"
                  type="button"
                  onClick={handleBackClick}
                >
                  Cancel
                </button>
                {isModifyMode && (
                  <button className="standarddeletebutton"
                    type="button"
                    onClick={handleDeleteClick}
                    disabled={formSubmitting || !termsAcknowledged}
                  >
                    Delete
                  </button>
                )}
              </div> */}

              <div className="button-grid">
                <button className="btn btn-primary"
                  type="submit"
                  disabled={formSubmitting || !termsAcknowledged || role==='xadmin'}
                >
                  {formSubmitting ? (isModifyMode ? "Updating..." : "Creating...") : (isModifyMode ? "Update" : "Create")}
                </button>

                <button className="btn btn-cancel"
                  type="button"
                  onClick={handleBackClick}
                >
                  Cancel
                </button>
                {/* {isModifyMode && localStorage.getItem('logonType') !== 'tenant' && ( */}
                {isModifyMode && (
                  <button className="btn btn-danger"
                    type="button"

                    onClick={handleDeleteClick}
                    disabled={formSubmitting || !termsAcknowledged}
                  >
                    Delete
                  </button>
                )}
              </div>





              {/* <div className="button-grid">
                <button>one</button>
                <button>two</button>
                <button>three</button>
              </div>
              || loggedInUser.role === 'rentalmanager'
              */}
            </div>
          </form>
        </div>
      </div>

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

      {/* <PlateLookup
        isOpen={isPlateLookupOpen}
        onClose={() => setIsPlateLookupOpen(false)}
        onPlateDetected={handlePlateDetected}
      /> */}
    </div>
  );
}

/*
  <button
                    type="button"
                    onClick={() => setIsPlateLookupOpen(true)}
                    style={{
                      padding: "5px 10px",
                      fontSize: "12px",
                      backgroundColor: "#1976d2",
                      color: "white",
                      border: "none",
                      borderRadius: "4px",
                      cursor: "pointer",
                      marginTop: "5px",

                    }}
                  >
                    Lookup Plate
                  </button>
                  */
