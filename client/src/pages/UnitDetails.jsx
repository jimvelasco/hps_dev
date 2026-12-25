import React, { useEffect, useState } from "react";
import { useParams, useNavigate, useLocation } from "react-router-dom";
import axios from "../services/api";
import { useHoa } from "../context/HoaContext";
import { useLoggedInUser } from "../hooks/useLoggedInUser";


import { useError } from "../context/ErrorContext";
import DashboardNavbar from "../components/DashboardNavbar";
import ModalAlert from "../components/ModalAlert";
import { getAWSResource } from "../utils/awsHelper";


export default function UnitDetails() {
  // const { hoaId: hoaid, unitnumber:unitnumber } = useParams();
  const { hoaId: hoaid } = useParams();
 //  console.log('START we are loading hoaid', hoaid)
  //   console.log('ud we are loading unitnumber',unitnumber)
  const navigate = useNavigate();
  const { hoa, loading: hoaLoading, error: hoaError, fetchHoaById } = useHoa();
  const { user: loggedInUser, loading: userLoading, clearLoggedInUser } = useLoggedInUser();
  const { setAppError } = useError();
  const [loading, setLoading] = useState(Boolean(!hoaid));
   const [isDayUseUnit, setIsDayUseUnit] = useState(false);
  const [error, setError] = useState(null);
    const [theUnit, setTheUnit] = useState(null);


  const [modal, setModal] = useState({ isOpen: false, type: "alert", title: "", message: "", onConfirm: null, onCancel: null });
  const location = useLocation();
  const { homeownersid, numonunit, which } = location.state || {};


  //const { unitNumber, role, vehicles, ownerOfUnit, vehid } = location.state || {};
  const [formData, setFormData] = useState({
    hoaid: homeownersid || hoaid || "",
    unitnumber: numonunit || "",
    bedrooms: 2,
    inventory_allowed_owner: "",
    // parking_allowed_unit: 2,
    parking_allowed_owner: 2,
    parking_allowed_renter: "",
    owner_free_parking: "",
    renter_free_parking: "",
    pincodeary: [],
    available_for_rent: 0,
    day_use_only: 0,
    is_resident: 0,

    daypasses_allowed_owner: 1,
    parking_allowed_tenant: 2,
    tenant_free_parking_spots: 2,
    daypasses_allowed_tenant: 0,
    daypasses_allowed_renter: 0


  });

  const [isSubmitting, setIsSubmitting] = useState(false);


  useEffect(() => {
    if (!numonunit && hoaid && hoa?.hoaid !== hoaid) {
      fetchHoaById(hoaid);
    }
  }, [numonunit, hoaid, hoa?.hoaid, fetchHoaById]);

  // this loads the defaults from the hoa settings
  useEffect(() => {
    if (numonunit || !hoa || hoa.hoaid !== hoaid) return;
    setFormData(prev => ({
      ...prev,
      hoaid,
      inventory_allowed_owner: prev.inventory_allowed_owner === "" ? hoa.inventory_allowed_owner ?? "" : prev.inventory_allowed_owner,
      parking_allowed_owner: prev.parking_allowed_owner === "" ? hoa.parking_allowed_owner ?? "" : prev.parking_allowed_owner,
      parking_allowed_renter: prev.parking_allowed_renter === "" ? hoa.parking_allowed_renter ?? "" : prev.parking_allowed_renter,
      owner_free_parking: prev.owner_free_parking === "" ? hoa.owner_free_parking_spots ?? "" : prev.owner_free_parking,
      renter_free_parking: prev.renter_free_parking === "" ? hoa.renter_free_parking_spots ?? "" : prev.renter_free_parking,

      daypasses_allowed_owner: prev.daypasses_allowed_owner === "" ? hoa.daypasses_allowed_owner ?? "" : prev.daypasses_allowed_owner,
      parking_allowed_tenant: prev.parking_allowed_tenant === "" ? hoa.parking_allowed_tenant ?? "" : prev.parking_allowed_tenant,
      tenant_free_parking_spots: prev.tenant_free_parking_spots === "" ? hoa.tenant_free_parking_spots ?? "" : prev.tenant_free_parking_spots,
      daypasses_allowed_tenant: prev.daypasses_allowed_tenant === "" ? hoa.daypasses_allowed_tenant ?? "" : prev.daypasses_allowed_tenant,
      daypasses_allowed_renter: prev.daypasses_allowed_renter === "" ? hoa.daypasses_allowed_renter ?? "" : prev.daypasses_allowed_renter,

    

    }));
   // setPincodeLength(hoa.config_params.onsite_button);
  }, [numonunit, hoaid, hoa]);

  // console.log('formdata is ', formData)
  // console.log('location state is ', location.state)


  useEffect(() => {
    if (!numonunit) return;
    //   const unum = loggedInUser.unitnumber;

    const fetchUnit = async () => {
      try {
        setLoading(true);
        setError(null);
        setTheUnit(null);
        //   console.log('submit form data is  is ', formData);
        //  const response = await axios.get(`/units/YV/111`);
        //  const response = await axios.get(`/YV/995`);
        let qry = `/units/${encodeURIComponent(homeownersid)}/${encodeURIComponent(numonunit)}`;
        //   console.log('qry', qry)
        const response = await axios.get(qry);
    //    console.log('Unit response is',response.data)
        if (response.data === null) {
          setError(<div style={{fontSize:"18px"}}>Unit <b>{numonunit}</b> not found. </div>);
          return;
        }
        setFormData({
          hoaid: response.data.hoaid || "",
          unitnumber: response.data.unitnumber || "",
          bedrooms: response.data.bedrooms ?? 0,
          inventory_allowed_owner: response.data.inventory_allowed_owner ?? 2,
          // parking_allowed_unit: response.data.parking_allowed_unit ?? 2,
          parking_allowed_owner: response.data.parking_allowed_owner ?? 2,
          parking_allowed_renter: response.data.parking_allowed_renter ?? 2,
          owner_free_parking: response.data.owner_free_parking ?? 2,
          renter_free_parking: response.data.renter_free_parking ?? 2,
          pincodeary: response.data.pincodeary || [],
          available_for_rent: response.data.day_use_only === 1 ? 0 : response.data.available_for_rent ?? 1,
          day_use_only: response.data.day_use_only ?? 0,
          is_resident: response.data.day_use_only === 1 ? 0 : response.data.is_resident ?? 0,


          daypasses_allowed_owner: response.data.daypasses_allowed_owner || 0,
          parking_allowed_tenant: response.data.parking_allowed_tenant || 0,
          tenant_free_parking_spots: response.data.tenant_free_parking_spots || 0,
          daypasses_allowed_tenant: response.data.daypasses_allowed_tenant || 0,
          daypasses_allowed_renter: response.data.daypasses_allowed_renter || 0

         
          // daypasses_allowed_owner: 1,
          // parking_allowed_tenant: 2,
          // tenant_free_parking_spots: 2,
          // daypasses_allowed_tenant: 0,
          // daypasses_allowed_tenant: 0


        });

         if (response.data.day_use_only === 1) {
     //     console.log('we have a day use unit')
          setIsDayUseUnit(true)
          }
          setTheUnit(response.data)



       // console.log('response.data._id',response.data._id)
      } catch (err) {
        setError(err.response?.data?.message || err.message || "Failed to fetch unit");
        console.error("Error fetching unit:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchUnit();
  }, [homeownersid, numonunit]);


  if (hoaError) {
    setAppError(hoaError);
    navigate(`/${hoaid}/error`);
    return null;
  }

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handlePinEntryChange = (index, field, value) => {
    setFormData(prev => ({
      ...prev,
      pincodeary: prev.pincodeary.map((entry, entryIndex) =>
        entryIndex === index ? { ...entry, [field]: value } : entry
      )
    }));
  };

  const handleAddPinEntry = () => {
    setFormData(prev => ({
      ...prev,
      pincodeary: [...prev.pincodeary, { pincode: "", action: "", description: "", uses_allowed: -1, uses_used: 0, expire_date: "" }]
    }));
  };

  const handleRemovePinEntry = (index) => {
    if (!isAdminView || index === 0) return;
    setFormData(prev => ({
      ...prev,
      pincodeary: prev.pincodeary.filter((_, entryIndex) => entryIndex !== index)
    }));
  };

const minPincodeLength =
  hoa?.hoaid === hoaid ? (hoa.config_params.min_pincode_length ?? 3) : 3;
  const maxPincodeLength = 
  hoa?.hoaid === hoaid ? (hoa.config_params.max_pincode_length ?? 3) : 3;

  const handleSubmit = async (e) => {
    e.preventDefault();
   //  console.log('WE ARE SUBMITTING',minPincodeLength)

    const pinCodes = formData.pincodeary.map(entry => entry.pincode);
    let pinError = null;
    if (pinCodes.length === 0) {
      pinError = "Please enter at least one PIN in PIN Entries.";
    } else {
      const pinPattern = new RegExp(`^[0-9]{${minPincodeLength},${maxPincodeLength}}$`);
      const invalidIndex = pinCodes.findIndex(pin => !pinPattern.test(pin));
      if (invalidIndex !== -1) {
        pinError = `PIN #${invalidIndex + 1} must be between  ${minPincodeLength} and  ${maxPincodeLength} numeric digits.`;
      } else if (new Set(pinCodes).size !== pinCodes.length) {
        pinError = "All PINs must be different.";
      }
    }
    if (pinError) {
      setModal({
        isOpen: true,
        type: "alert",
        title: "Validation Error",
        message: pinError,
        confirmText: "OK",
        onConfirm: () => {
          setModal(prev => ({ ...prev, isOpen: false }))
        }
      });
      return;
    }
    setIsSubmitting(true);
    try {
      const submitData = {
        hoaid: formData.hoaid,
        unitnumber: formData.unitnumber,
        bedrooms: formData.bedrooms ? parseInt(formData.bedrooms) : 0,
        pincodeary: formData.pincodeary,
        available_for_rent: formData.available_for_rent,
        ...(isAdminView && { day_use_only: formData.day_use_only }),
        is_resident: formData.is_resident,
        inventory_allowed_owner: formData.inventory_allowed_owner ? parseInt(formData.inventory_allowed_owner) : undefined,
        // parking_allowed_unit: formData.parking_allowed_unit !== "" ? Number(formData.parking_allowed_unit) : undefined,
        parking_allowed_renter: formData.parking_allowed_renter !== "" ? parseInt(formData.parking_allowed_renter) : undefined,
        parking_allowed_owner: formData.parking_allowed_owner ? parseInt(formData.parking_allowed_owner) : undefined,
        owner_free_parking: formData.owner_free_parking ? parseInt(formData.owner_free_parking) : undefined,
        renter_free_parking: formData.renter_free_parking !== "" ? parseInt(formData.renter_free_parking) : undefined,

        daypasses_allowed_owner: formData.daypasses_allowed_owner ? parseInt(formData.daypasses_allowed_owner) : undefined,
        parking_allowed_tenant: formData.parking_allowed_tenant ? parseInt(formData.parking_allowed_tenant) : undefined,
        tenant_free_parking_spots: formData.tenant_free_parking_spots ? parseInt(formData.tenant_free_parking_spots) : undefined,
        daypasses_allowed_tenant: formData.daypasses_allowed_tenant ? parseInt(formData.daypasses_allowed_tenant) : undefined,
        daypasses_allowed_renter: formData.daypasses_allowed_renter ? parseInt(formData.daypasses_allowed_renter) : undefined
      };

     // console.log('UNIT DETAILS SUBMIT DATA', submitData)



      //   console.log('user detail submit data is ', submitData);
      let qry = `/units/updateunit/`;

      // qry = `/units/updateunit/`


      // const response = await axios.put(`/users/${userId}`, submitData);

      if (!numonunit) {
        const response = await axios.post("/units", submitData);
        if (response.status === 201) {
          setModal({
            isOpen: true,
            type: "alert",
            title: "Success",
            message: `Unit ${response.data.unit.unitnumber} created successfully.`,
            confirmText: "OK",
            onConfirm: () => {
              setModal(prev => ({ ...prev, isOpen: false }))
              navigate(`/${hoaid}/users`);
            }
          });
        }
      } else {
        const response = await axios.put(qry, submitData);
        if (response.status === 200) {
          setModal({
            isOpen: true,
            type: "alert",
            title: "Success",
            message: `Unit ${response.data.unit.unitnumber} updated successfully.`,
            confirmText: "OK",
            onConfirm: () => {
              setModal(prev => ({ ...prev, isOpen: false }))
              //   navigate(`/${hoaid}/dashboard`);
              navigate(-1);
            }
          });
        }

      }


    } catch (err) {
      let serverResponse = err.response.data;
      //   console.log('server response', serverResponse);
      setModal({
        isOpen: true,
        type: "alert",
        title: "Validation Error",
        message: `Error: ${serverResponse.errors?.[0]?.message || serverResponse.message || err.message}`,
        confirmText: "OK",
        onConfirm: () => {
          setModal(prev => ({ ...prev, isOpen: false }))
        }
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  // message: `Error: ${err.response?.data?.message || err.message}`,

  const handleBackToUsers = () => {
    // console.log('back to dashboard', which)
    // console.log('we are loading hoaid',hoaid)
    // console.log('we are loading unitnumber',unitnumber)
    let qry = `/${hoaid}/dashboard`;
    if (which === 'admin') {
      qry = `/${hoaid}/users`;
    }
    navigate(qry);
  };

  const handleDelete = async () => {
    //const theunitid = unitId.
    setModal({
      isOpen: true,
      type: "confirm",
      title: "Confirm Delete",
      message: `Are you sure you want to delete ${formData.unitnumber}? This action cannot be undone.`,
      confirmText: "Delete",
      cancelText: "Cancel",
      onConfirm: async () => {
        setModal(prev => ({ ...prev, isOpen: false }));
        setIsSubmitting(true);
        try {
          await axios.delete(`/units/${encodeURIComponent(hoaid)}/${encodeURIComponent(formData.unitnumber)}`);
          setModal({
            isOpen: true,
            type: "alert",
            title: "Success",
            message: "Unit deleted successfully",
            confirmText: "OK",
            onConfirm: () => {
              setModal(prev => ({ ...prev, isOpen: false }));
              navigate(`/${hoaid}/users`);
            }
          });
        } catch (err) {
          setModal({
            isOpen: true,
            type: "alert",
            title: "Error",
            message: err.response?.data?.message || err.message || "Failed to delete unit",
            confirmText: "OK",
            onConfirm: () => {
              setModal(prev => ({ ...prev, isOpen: false }));
            }
          });
        } finally {
          setIsSubmitting(false);
        }
      },
      onCancel: () => {
        setModal(prev => ({ ...prev, isOpen: false }));
      }
    });
  };

  const navButtons = [
    {
      label: "Back",
      onClick: handleBackToUsers,
      color: "#1976d2",
      hoverColor: "#1565c0"
    }
  ];

  let backgroundImage = '';
  if (hoa) {
    backgroundImage = getAWSResource(hoa, 'BI');
  }
  const isEditMode = !!numonunit;

  

  const isAdminView = which === 'admin' && loggedInUser?.role === 'admin';
  // console.log('isEditMode', isEditMode);
  //  console.log('isAdminView', isAdminView);

  return (
    <div style={{ minHeight: "100vh", backgroundColor: "#f5f5f5", backgroundImage: `url('${backgroundImage}')`, backgroundSize: "cover", backgroundPosition: "center", backgroundAttachment: "fixed" }}>
      <DashboardNavbar title={isEditMode ? "Edit Unit" : "Create Unit"} buttons={navButtons} />

      <div style={{ padding: "30px", maxWidth: "800px", margin: "0 auto" }}>
        {error && (
          <div style={{
            backgroundColor: "#f8d7da",
            color: "#721c24",
            padding: "15px",
            borderRadius: "4px",
            marginBottom: "20px",
            border: "1px solid #f5c6cb"
          }}>
            {error}
          </div>
        )}

        {loading || (isEditMode && !theUnit && !error) || (!numonunit && (!hoa || hoa.hoaid !== hoaid)) ? (
          <p style={{ color: "#666" }}>Loading unit data...</p>
        ) : isEditMode && !theUnit ? null : (
          <div style={{
            backgroundColor: "white",
            padding: "30px",
            borderRadius: "8px",
            boxShadow: "0 2px 8px rgba(0, 0, 0, 0.1)"
          }}>
            <h2 style={{ color: "#1976d2", marginTop: 0, marginBottom: "10px" }}>
              {isEditMode ? "Edit Unit" : "Create New Unit"}
            </h2>

            <form onSubmit={handleSubmit}>


              <div style={{ marginBottom: "15px" }}>
                <label style={{ display: "block", marginBottom: "5px", fontWeight: "bold" }}>
                  Unit Number
                </label>
                <input className="standardinput"
                  type="text"
                  name="unitnumber"
                  value={formData.unitnumber}
                  onChange={handleInputChange}
                  disabled={!isAdminView}
                />
              </div>
           
              {(isAdminView || isEditMode) && !isDayUseUnit && (
              <div className="unit-checkbox-row" style={{marginTop:"30px"}}>
                <input
                  id="unit-available_for_rent"
                  type="checkbox"
                  checked={formData.available_for_rent === 1}
                  onChange={(e) => setFormData(prev => ({ ...prev, available_for_rent: e.target.checked ? 1 : 0 }))}
                  disabled={false}
                />
                  <label className="input-label" htmlFor="unit-available_for_rent"
                    title="This flag will prevent the unit number from even showing in the list when a non-owner uses the app">
                    Available for Rent
                  </label>
              </div>
              )}

               {(isAdminView || isEditMode ) && !isDayUseUnit && (

                <div className="unit-checkbox-row" style={{marginTop:"15px"}}>
        
                <input
                  id="unit-is_resident"
                  type="checkbox"
                  checked={formData.is_resident === 1}
                  onChange={(e) => setFormData(prev => ({ ...prev, is_resident: e.target.checked ? 1 : 0 }))}
                  disabled={false}
                />
                <label className="input-label" htmlFor="unit-is_resident" title="Is this the Owner's primary residence">Primary Residence for Owner</label>
              </div>
               )}

                {(isAdminView  || isDayUseUnit) && (

               <div className="unit-checkbox-row" style={{marginTop:"15px",marginBottom:"30px"}}>
                <input
                  id="unit-day_use_only"
                  type="checkbox"
                  checked={formData.day_use_only === 1}
                  onChange={(e) => setFormData(prev => ({ ...prev, day_use_only: e.target.checked ? 1 : 0 }))}
                  disabled={  isDayUseUnit || isEditMode }
                />
                <label className="input-label" htmlFor="unit-day_use_only" title="The virual room will only allow day passes">Day Pass Only Unit</label>
              </div>
                 )} 

               
             




              <fieldset className="input-group">
                <legend><b>PIN Entries</b></legend>
                {formData.pincodeary.map((entry, index) => (

                  <div className="input-group" key={entry._id || index}>
                    <div className="page-label">
                      <label className="input-label_normal" htmlFor={`unit-pin-${index}`}>PIN #{index + 1}</label>
                      {isAdminView && index > 0 && (
                        <button
                          className="btnxs btn-danger" style={{ marginBottom: "10px", marginTop: "5px", width: "80px" }}
                          type="button"
                          onClick={() => handleRemovePinEntry(index)}
                          disabled={isSubmitting}
                          aria-label={`Delete PIN #${index + 1}`}
                        >
                          Delete
                        </button>
                      )}
                    </div>
                    <input
                      id={`unit-pin-${index}`}
                      className="standardinput"
                      type="text"
                      inputMode="numeric"
                      value={entry.pincode ?? ""}
                      onChange={(e) => handlePinEntryChange(index, "pincode", e.target.value)}
                      // disabled={!isAdminView && entry.action !== "standard"}
                      // disabled={false}
                      required
                    />
                    <label className="input-label_normal" style={{ marginTop: "10px" }} htmlFor={`unit-pin-action-${index}`}>Action</label>
                    <select
                      id={`unit-pin-action-${index}`}
                      className="standardselect100"
                      value={entry.action ?? ""}
                      onChange={(e) => handlePinEntryChange(index, "action", e.target.value)}
                      disabled={!isAdminView}
                      required
                    >
                     
                      <option value="">--Select action--</option>
                      <option value="renter">Short Term Renter</option>
                       <option value="dayuseonly">Day Pass</option>
                    </select>

                    {isAdminView && (
                    <div style={{ border: "0px solid black" }}>

                      <label className="input-label_normal" htmlFor={`unit-pin-description-${index}`}>Description</label>
                      <input
                        id={`unit-pin-description-${index}`}
                        className="standardinput"
                        type="text"
                        value={entry.description ?? ""}
                        onChange={(e) => handlePinEntryChange(index, "description", e.target.value)}
                        disabled={false}
                      />
                      <label className="input-label_normal" style={{ marginTop: "10px", display:"block" }} htmlFor={`unit-pin-uses-allowed-${index}`}>
                        Number of Uses Allowed &nbsp;&nbsp;&nbsp;
                        <span style={{fontSize: "14px"}}>(-1, unlimited)</span></label>
                      <input
                        id={`unit-pin-uses-allowed-${index}`}
                        className="standardinput"
                        type="number"
                        value={entry.uses_allowed ?? 0}
                        onChange={(e) => handlePinEntryChange(index, "uses_allowed", e.target.value === "" ? "" : Number(e.target.value))}
                        disabled={!isAdminView}
                      />
                      <label className="input-labe_normal" style={{ marginTop: "10px", display:"block"}} htmlFor={`unit-pin-uses-used-${index}`}>Number Used</label>
                      <input
                        id={`unit-pin-uses-used-${index}`}
                        className="standardinput"
                        type="number"
                        value={entry.uses_used ?? -1}
                        onChange={(e) => handlePinEntryChange(index, "uses_used", e.target.value === "" ? "" : Number(e.target.value))}
                        disabled={!isAdminView}
                      />
                      <label className="input-label_normal" style={{ marginTop: "10px" , display:"block"}} htmlFor={`unit-pin-expire-date-${index}`}>Expiration Date</label>
                      <input
                        id={`unit-pin-expire-date-${index}`}
                        className="input-date2"
                        type="date"
                        value={entry.expire_date?.slice(0, 10) ?? ""}
                        onChange={(e) => handlePinEntryChange(index, "expire_date", e.target.value)}
                        disabled={!isAdminView}
                      />
                    </div>
                    )}





                  </div>
                ))}
                {isAdminView && (
                  <button className="btns btn-primary" type="button" onClick={handleAddPinEntry}>
                    Add PIN Entry
                  </button>
                )}
              </fieldset>


              <fieldset className="input-group">
                <legend><b>Unit</b></legend>

                <div style={{ marginBottom: "15px" }}>
                  <label style={{ display: "block", marginBottom: "5px", fontWeight: "bold" }}>
                    Bedrooms
                  </label>
                  <input className="standardinput"
                    type="number"
                    name="bedrooms"
                    value={formData.bedrooms}
                    onChange={handleInputChange}
                    disabled={!isAdminView}
                  />
                </div>


                <div style={{ marginBottom: "15px" }}>
                  <label style={{ display: "block", marginBottom: "5px", fontWeight: "bold" }}>
                    Inventory Allowed (Unit)
                  </label>
                  <input className="standardinput"
                    type="number"
                    name="inventory_allowed_owner"
                    value={formData.inventory_allowed_owner}
                    onChange={handleInputChange}
                    disabled={!isAdminView}

                  />
                </div>

                {/* <div className="input-group">
                  <label className="input-label" htmlFor="parking_allowed_unit">Unit Parking Allowed</label>
                  <input
                    id="parking_allowed_unit"
                    className="standardinput"
                    type="number"
                    min="0"
                    name="parking_allowed_unit"
                    value={formData.parking_allowed_unit}
                    onChange={handleInputChange}
                    disabled={!isAdminView}
                  />
                </div> */}

              </fieldset>

              <fieldset className="input-group">
                <legend><b>Owner</b></legend>
                <div style={{ marginBottom: "15px" }}>
                  <label style={{ display: "block", marginBottom: "5px", fontWeight: "normal" }}>
                    Parking Spaces Allowed
                  </label>
                  <input className="standardinput"
                    type="number"
                    name="parking_allowed_owner"
                    value={formData.parking_allowed_owner}
                    onChange={handleInputChange}
                    disabled={!isAdminView}
                  />
                </div>

                <div style={{ marginBottom: "15px" }}>
                  <label style={{ display: "block", marginBottom: "5px", fontWeight: "normal" }}>
                    Free Parking Spaces (No Charge)
                  </label>
                  <input className="standardinput"
                    type="number"
                    name="owner_free_parking"
                    value={formData.owner_free_parking}
                    onChange={handleInputChange}
                    disabled={!isAdminView}
                  />
                </div>

                <div style={{ marginBottom: "15px" }}>
                  <label className="input-label" style={{ marginBottom: "5px", fontWeight: "normal" }}>Day Passes Allowed</label>
                  <input
                    type="number"
                    className="standardinput"
                    name="daypasses_allowed_owner"
                    value={formData.daypasses_allowed_owner}
                    onChange={handleInputChange}
                    disabled={!isAdminView}
                  />
                </div>
              </fieldset>



              <fieldset className="input-group">
                <legend><b>Tenant (Long Term Renter)</b></legend>

                <div style={{ marginBottom: "15px" }}>
                  <label className="input-label" style={{ marginBottom: "5px", fontWeight: "normal" }}>Parking Spaces Allowed</label>
                  <input
                    type="number"
                    className="standardinput"
                    name="parking_allowed_tenant"
                    value={formData.parking_allowed_tenant}
                    onChange={handleInputChange}
                    disabled={!isAdminView}
                  />
                </div>

                <div style={{ marginBottom: "15px" }}>
                  <label className="input-label" style={{ marginBottom: "5px", fontWeight: "normal" }}>Free Parking Spaces (No Charge)</label>
                  <input
                    type="number"
                    className="standardinput"
                    name="tenant_free_parking_spots"
                    value={formData.tenant_free_parking_spots}
                    onChange={handleInputChange}
                    disabled={!isAdminView}
                  />
                </div>
                <div style={{ marginBottom: "15px" }}>
                  <label className="input-label" style={{ marginBottom: "5px", fontWeight: "normal" }} >Day Passes Allowed</label>
                  <input
                    type="number"
                    className="standardinput"
                    name="daypasses_allowed_tenant"
                    value={formData.daypasses_allowed_tenant}
                    onChange={handleInputChange}
                    disabled={!isAdminView}
                  />
                </div>
              </fieldset>








              <fieldset className="input-group">
                <legend><b>Renter</b></legend>

                <div style={{ marginBottom: "15px" }}>
                  <label style={{ display: "block", marginBottom: "5px", fontWeight: "normal" }}>
                    Parking Spaces Allowed
                  </label>
                  <input className="standardinput"
                    type="number"
                    name="parking_allowed_renter"
                    value={formData.parking_allowed_renter}
                    onChange={handleInputChange}
                    disabled={!isAdminView}
                  />
                </div>

                <div style={{ marginBottom: "15px" }}>
                  <label style={{ display: "block", marginBottom: "5px", fontWeight: "normal" }}>
                    Free Parking Spaces (No Charge)
                  </label>
                  <input className="standardinput"
                    type="number"
                    name="renter_free_parking"
                    value={formData.renter_free_parking}
                    onChange={handleInputChange}
                    disabled={!isAdminView}
                  />
                </div>


                {/* <div style={{ marginBottom: "15px" }}>
                  <label className="input-label" style={{ marginBottom: "5px", fontWeight: "normal" }}>Day Passes Allowed</label>
                  <input
                    type="number"
                    className="standardinput"
                    name="daypasses_allowed_renter"
                    value={formData.daypasses_allowed_renter}
                    onChange={handleInputChange}
                    disabled={!isAdminView}
                  />
                </div> */}




              </fieldset>

              


              <div className="button-grid">
                <button className="btn btn-primary"
                  type="submit"
                  disabled={isSubmitting}

                >
                  {isSubmitting ? "Saving..." : isEditMode ? "Update Unit" : "Create Unit"}
                </button>

                <button className="btn btn-cancel"
                  type="button"
                  onClick={handleBackToUsers}
                  disabled={isSubmitting}
                >
                  Cancel
                </button>
                {isAdminView && (
                  <button className="btn btn-danger"
                    type="button"

                    onClick={handleDelete}
                    disabled={isSubmitting}
                  >
                    Delete
                  </button>
                )}
              </div>

            </form>
          </div>
        )}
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
    </div>
  );
}

/* 
the user profile can change the following
first_name
last_name
phone
email
password need a confirm field so they match
pincode
renter_free_parking
unit not available for rent
unitnumber is not editable
*/
