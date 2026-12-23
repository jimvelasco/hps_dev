import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import axios from "../services/api";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faXmark } from "@fortawesome/free-solid-svg-icons";
import { useHoa } from "../context/HoaContext";
import { useError } from "../context/ErrorContext";
import { getAWSResource } from "../utils/awsHelper";
import ModalAlert from "../components/ModalAlert";

export default function RentersLogin() {
    const { hoaId } = useParams();
    const navigate = useNavigate();
    const { hoa, loading, error, fetchHoaById } = useHoa();
    const { setAppError } = useError();
    const [units, setUnits] = useState([]);
    const [unitsAFR, setUnitsAFR] = useState([]);
    const [selectedUnit, setSelectedUnit] = useState("");
    const [pin, setPin] = useState("");
    const [nonownerType, setOtherType] = useState("");
    const [loadingUnits, setLoadingUnits] = useState(false);
    const [showTypeMismatch, setShowTypeMismatch] = useState(false);
    const availableUnits = nonownerType === "renter" ? unitsAFR : nonownerType === "dayuseonly" ? units : [];

    useEffect(() => {
        localStorage.removeItem("token");
        // console.log("RentersLogin component mounted");
        if (hoa && hoa.use_demo_mode === 1) {
            setSelectedUnit('889');
            setPin('8891');
            // console.log('hoa.config_params',hoa.config_params);

        }
        if (hoa && hoa.config_params.daypass_enabled === 0) {
          // setOtherType('renter');
        }

    }, []);

    useEffect(() => {
        if (hoaId) {
            // console.log("renters.jsx Fetching HOA data for ID:", hoaId);
            fetchHoaById(hoaId).catch((err) => {
                setAppError(err.message || "Failed to load HOA data");
                navigate("/error");
            });
        }
    }, [hoaId, fetchHoaById, setAppError, navigate]);

    useEffect(() => {
        if (hoaId) {
            fetchUnits(hoaId);
        }
    }, [hoaId]);

    const fetchUnitsx = async (hoaId) => {
        setLoadingUnits(true);
        try {
            const response = await axios.get("/users", { params: { hoaid: hoaId } });
            const unitNumbers = response.data
                .filter(user => user.unitnumber)
                .map(user => ({ id: user._id, unitnumber: user.unitnumber }));
            unitNumbers.sort((a, b) => parseInt(a.unitnumber) - parseInt(b.unitnumber));
            setUnits(unitNumbers);
        } catch (err) {
            // console.error("Error fetching units:", err);
            setAppError("Failed to load unit numbers");
            navigate(`/${hoaId}/error`);
        } finally {
            setLoadingUnits(false);
        }
    };

    const fetchUnits = async (hoaId) => {
        setLoadingUnits(true);
        try {
            const response = await axios.get("/units", { params: { hoaid: hoaId } });
            // const unitNumbersAFR = response.data.filter(unit => unit.unitnumber && (unit.available_for_rent === 1 || unit.day_use_only === 1))
            //     .map(unit => ({ id: unit._id, unitnumber: unit.unitnumber,day_use_only: unit.day_use_only ,available_for_rent: unit.available_for_rent}));

            const unitNumbersAFR = response.data.filter(unit => unit.unitnumber && (unit.available_for_rent === 1))
                .map(unit => ({ id: unit._id, unitnumber: unit.unitnumber,day_use_only: unit.day_use_only ,available_for_rent: unit.available_for_rent}));

            const unitNumbersAll = response.data
                .map(unit => ({ id: unit._id, unitnumber: unit.unitnumber,day_use_only: unit.day_use_only ,available_for_rent: unit.available_for_rent}));

            unitNumbersAFR.sort((a, b) => String(a.unitnumber).localeCompare(String(b.unitnumber), undefined, { numeric: true }));
            unitNumbersAll.sort((a, b) => String(a.unitnumber).localeCompare(String(b.unitnumber), undefined, { numeric: true }));

             
            //   console.log('unit numbers array all',unitNumbersAll);
            setUnitsAFR(unitNumbersAFR);
            setUnits(unitNumbersAll);
            
        } catch (err) {
            // console.error("Error fetching units:", err);
            setAppError("Failed to load unit numbers");
            navigate(`/${hoaId}/error`);
        } finally {
            setLoadingUnits(false);
        }
    };

    /*     */
    const handleSubmit = async (e) => {
        //  console.log("handleSubmit called in renterslogin.jsx");
        e.preventDefault();
        const nonownerTypeText = nonownerType ? e.currentTarget.elements.namedItem("nonownerType").selectedOptions[0].text : "";
        const unitNumber = selectedUnit.trim();
        if (!unitNumber || !pin) {
            setAppError("Please select a unit and enter a pin");
            navigate(`/${hoaId}/error`);
            return;
        }
        const matchesUnitNumber = (unit) => String(unit.unitnumber) === unitNumber;
        if (!units.some(matchesUnitNumber)) {
            setAppError("Please select a valid unit number.");
            navigate(`/${hoaId}/error`);
            return;
        }
        if (nonownerType === "renter" && !unitsAFR.some(matchesUnitNumber)) {
            setAppError(`Unit number ${unitNumber} is not available for rent.`);
            navigate(`/${hoaId}/error`);
            return;
        }

        localStorage.setItem('unitNumber', unitNumber);
        localStorage.setItem('logonType', "");
        try {
            const response = await axios.post(`/users/renters/verify-pin`, {
                hoaId,
                unitNumber,
                pinCode: pin
            });

            // console.log('RENTERS LOGIN PIN ACTION IS ', response.data.action)
            // console.log('RENTERS LOGIN PIN INDEX IS ', response.data.pinIndex)
            // console.log('RENTERS LOGIN PINCODEARY LENGTH IS ', response.data.pinCodeArrayLength);
            // console.log('RENTERS LOGIN PINCODEACTIONARY IS ', response.data.pinActionAry);
            // console.log('RENTERS LOGIN NON OWNER TYPE IS ', nonownerType);

            //  console.log('');

            let pincodeaction = response.data.action;
            let pincodeindex = response.data.pinIndex;
            let pincodearylength = response.data.pinCodeArrayLength;
            let pinactionary = response.data.pinActionAry;

          //  console.log('pinactionary', pinactionary)

           
            //  pincodearylength > 1 means the user has more than the default pin.  
            // the pin itself know which type of person it is for (contractor or visitor)

            // this works
            if (pincodearylength === 1) {
                pincodeaction = nonownerType;
            }
            if (pincodearylength > 1) {
                if (pinactionary.includes(nonownerType)) {
                  //  console.log('pin is in pinary')
                    if (pincodeaction !== nonownerType) {
                        setShowTypeMismatch(true);
                        return;
                    } else {
                        pincodeaction = nonownerType;
                    }
                } else {
                   // console.log('pin is NOT in pinary')
                    pincodeaction = nonownerType;
                }
            }

         //   console.log('pincodeindex',pincodeindex,'pincodeaction',pincodeaction,'pin',pin)

            /*
            <option value="renter">Short Term Renter</option>
                       <option value="dayuseonly">Day Use</option>
                        <option value="multiday">Multiple Days (day use)</option>
            */

            // if (pincodearylength === 1) {
            //     pincodeaction = 'renter';
            // }
            // if (pincodearylength > 1) {
            //     if (pinactionary.includes('dayuseonly')) {
            //         pincodeaction = 'dayuseonly'
            //     }
            //        if (pinactionary.includes('multiday')) {
            //          pincodeaction = 'multiday'
            //      }
            // }


            localStorage.setItem("token", response.data.token);

            // Navigate to renter vehicles
            navigate(`/${hoaId}/rentervehicles/${encodeURIComponent(unitNumber)}`, {
                state: { nonownerType, nonownerTypeText, unitNumber, pincodeValue: pin, pincodeAction: pincodeaction, createdfrom: 'renterlogin' }
            });

        } catch (err) {
            setAppError(err.response?.data?.message || "Invalid PIN");
            // navigate("/error");
            navigate(`/${hoaId}/error`);
        }
    };


    /*
    */


    if (loading) {
        return <div style={{ padding: "20px" }}>Loading HOA data...</div>;
    }

    if (error) {
        setAppError(error);
        navigate("/error");
        return null;
    }

    const handleCancelClick = () => {
        navigate(`/${hoaId}`);
        //  navigate(-1);
    };
    let backgroundImage = '';
    if (hoa) {
        backgroundImage = getAWSResource(hoa, 'BI');
     //   console.log('hoa.config_params.daypass_enabled',hoa.config_params?.daypass_enabled)
     //    console.log('hoa.config_params',hoa.config_params)
    }

    return (
        <div style={{
            backgroundImage: `url('${backgroundImage}')`,
            backgroundSize: "cover",
            backgroundPosition: "center",
            backgroundAttachment: "fixed",
            minHeight: "100vh",

        }}>
            <div className="standardtitlebar_nh">
                <h3 onClick={() => navigate(`/${hoaId}`)}>HOA Parking Solutions</h3>
                <h3 style={{ marginTop: "8px", color: "#ffffff" }}>{hoa && hoa.name}</h3>
            </div>

            {/* navigate(`/${hoaId}`); */}

            <div className="loginboxes">
                <div style={{ marginTop: "10px", textAlign: "center" }}>
                    <h3>Unit Selection</h3>

                </div>

                {loadingUnits ? (
                    <p>Loading units...</p>
                ) : (
                    <form onSubmit={handleSubmit} style={{ marginTop: "10px", marginLeft: "15px" }}>

                        <div style={{ marginBottom: "15px", marginTop: "10px" }}>
                            <label style={{ display: "block", marginBottom: "5px", fontWeight: "bold" }}>
                                Type
                            </label>

                            <select className="standardselect100"
                                name="nonownerType"
                                value={nonownerType}
                                onChange={(e) => {
                                    setOtherType(e.target.value);
                                    setSelectedUnit("");
                                }}
                                required
                            >
                                <option value="">-- Select type --</option>
                                <option value="renter">Short Term Renter</option>
                                {hoa?.config_params?.daypass_enabled === 1 && (<option value="dayuseonly">Day Pass</option>)}

                            </select>
                        </div>
                        <div style={{ marginBottom: "15px" }}>
                            <label htmlFor="unit" style={{ display: "block", marginBottom: "8px", fontWeight: "bold" }}>
                                Unit Number
                            </label>
                            <input className="standardinput"
                                id="unit"
                                name="unitNumber"
                                type="text"
                                list="unit-options"
                                value={selectedUnit}
                                onChange={(e) => setSelectedUnit(e.target.value)}
                                placeholder="Enter or select a unit"
                                required
                            />
                            <datalist id="unit-options">
                                {availableUnits.map((unit) => (
                                    <option key={unit.id} value={unit.unitnumber} />
                                ))}
                            </datalist>
                        </div>

                        <div style={{ marginBottom: "20px" }}>
                            <label htmlFor="pin" style={{ display: "block", marginBottom: "8px", fontWeight: "bold" }}>
                                PIN Code
                            </label>
                            <input className="standardinput"
                                id="pin"
                                name="pinCode"
                                type="password"
                                value={pin}
                                onChange={(e) => setPin(e.target.value)}

                                required
                            />
                        </div>


                        <div className="button-grid">
                            <button className="btn btn-primary"
                                type="submit"
                            >
                                Submit
                            </button>
                            <button className="btn btn-cancel"
                                type="button"
                                onClick={handleCancelClick}
                            >
                                Cancel
                            </button>
                        </div>


                    </form>
                )}
            </div>
            <ModalAlert
                isOpen={showTypeMismatch}
                title="Validation Error"
                message="Invalid Pin Code"
                onConfirm={() => setShowTypeMismatch(false)}
            />
        </div>
    );
}


//  style={{
//                                 // width: "100%",
//                                 padding: "12px",
//                                 backgroundColor: "#007bff",
//                                 color: "white",
//                                 border: "none",
//                                 borderRadius: "4px",
//                                 fontSize: "16px",
//                                 cursor: "pointer",
//                                 fontWeight: "bold"
//                             }}
//                             onMouseOver={(e) => {
//                                 e.target.style.backgroundColor = "#0056b3";
//                             }}
//                             onMouseOut={(e) => {
//                                 e.target.style.backgroundColor = "#007bff";
//                             }}
