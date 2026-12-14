import React from "react";
import TableButton from "./TableButton";
import { formatPhoneNumber } from "../utils/vehicleHelpers";

import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faSquareCheck,faSquare } from '@fortawesome/free-regular-svg-icons';

export default function VehiclesGridPhone({ vehicles, role, sortColumn, sortDirection, handleSort, 
  handleDetailsClick, handlePaymentClick, getVehicleActiveStatusBoolean, utcDateOnly,handleMakeInactive }) {
  // console.log('role in VehiclesGrid:', vehicles);

  const today = new Date();
  const localToday = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, "0")}-${String(today.getDate()).padStart(2, "0")}`;
  const bgcolor = vehicle => vehicle.enddate === localToday && vehicle.carownertype === "renter" ? "vehicle-enddate-today" : "vehicle-enddate-other";
  const buttondisabled = vehicle => vehicle.enddate === localToday  && vehicle.carownertype === "renter" ? 1 : 0;

  /*
  <button className="btns btn-secondary"
                onClick={() => handleDetailsClick(vehicle)}
                disabled={buttondisabled(vehicle) === 1}>
                {vehicle.plate + (vehicle.plate_state ? ` (${vehicle.plate_state})` : "")}
              </button>
              */
  

  return (

    <div style={{
      display: 'flex',
      flexWrap: 'wrap',
      gap: '10px',
      justifyContent: 'center'
    }}>
      {vehicles.map((vehicle, index) => (
        <div className={`grid-container-3_oldhoa ${bgcolor(vehicle)}`} key={vehicle._id} >
          <div className="full-row">
            <div className="button-grid" style={{ marginBottom: '10px' }}>
              <button className="btns btn-secondary"
                onClick={() => handleDetailsClick(vehicle)}
                >
                {vehicle.plate + (vehicle.plate_state ? ` (${vehicle.plate_state})` : "")}
              </button>
            </div>
          </div>


          <div className={`full-row`} style={{marginBottom:"5px"}}>
            {vehicle.carownertype === 'dayuseonly' ? 'DAY PASS' : vehicle.carownertype === 'multiday' ? 'CONTRACTOR (Day Pass)' :
              vehicle.carownertype?.toUpperCase() ?? ""}
          </div>

          {buttondisabled(vehicle) === 1 ? (
            <div className={`full-row `}>&nbsp;</div>
          ) : (
            <div className={`full-row-firsttwo `}>{vehicle.carowner_lname || "N/A"}, {vehicle.carowner_fname || "N/A"}</div>
           
          )}
          <div className="full-row-lastone" >
           
            {vehicle.handicapped === 1 ? (
              <>
               <span style={{ marginRight: "5px",marginBottom:"5px",fontSize:".8em",fontWeight:"bold" }}>HC</span>
              <FontAwesomeIcon
                icon={faSquareCheck}
              />
              </>
            ) : ( null
              // <FontAwesomeIcon
              //   icon={faSquare}  
              // />
            )}
            {/* <span style={{marginRight:"5px"}}>HC </span> */}

            {/* <span
              className="vehicle-status-checkbox"
              role="img"
              aria-label={vehicle.handicapped === 1 ? "HC: Yes" : "HC: No"}
            >
              {vehicle.handicapped === 1 && <FontAwesomeIcon icon={faCheck} size="xs" />}
            </span> */}
            
            {/* <input
              type="checkbox"
              id="vehicle-handicapped"
              name="handicapped"
              readOnly="1"
              disabled
              checked={vehicle.handicapped === 1}
              style={{ width: "18px", height: "18px", cursor: "pointer" }}
            /> */}
          </div>

          <div className="full-row" style={{ marginBottom: '10px', marginTop: '5px', fontSize: '14px', fontStyle: 'normal' }}>{vehicle.company || ""}

          </div>



          <div className="grid-item-bold">Unit</div>
          {/* <div className="grid-item-bold" style={{marginTop:"15px"}}>{vehicle.carownertype ? 
                     vehicle.carownertype.charAt(0).toUpperCase() + vehicle.carownertype.slice(1) : ""}
                     </div> */}

          <div className="grid-item-bold" style={{ marginTop: "0px" }}>Phone</div>

          <div className="grid-item-bold">Type</div>

          <div className="grid-item-normal row-with-gap">{vehicle.unitnumber || "N/A"}</div>
          {/* <div className="grid-item-normal row-with-gap" >cbt {vehicle.createdbytype} */}
          {buttondisabled(vehicle) === 1 ? (
            <div className="grid-item-normal row-with-gap">&nbsp;</div>
          ) : (
            <div className="grid-item-normal row-with-gap" style={{ marginTop: "0px" }}>
              {vehicle.carownerphone ? vehicle.carownerphone : ""}
            </div>)}

          <div className="grid-item-normal row-with-gap">{vehicle.vehicle_type || "N/A"}</div>

          <div className="grid-item-bold">Make</div>
          <div className="grid-item-bold">Model</div>
          <div className="grid-item-bold">Year</div>

          <div className="grid-item-normal row-with-gap">{vehicle.make || "N/A"}</div>
          <div className="grid-item-normal row-with-gap">{vehicle.model || "N/A"}</div>
          <div className="grid-item-normal row-with-gap">{vehicle.year || "N/A"}</div>

          <div className="grid-item-bold" >Check In</div>
          <div className="grid-item-bold">Check Out</div>
          <div className="grid-item-bold">Color</div>




          {/* <div className="grid-item-normal row-with-gap">{utcDateOnly(vehicle.checkin)}</div>
          <div className="grid-item-normal row-with-gap">{utcDateOnly(vehicle.checkout)}</div>
           <div className="grid-item-normal row-with-gap">{vehicle.color}</div> */}

          <div className="grid-item-normal row-with-gap" >{vehicle.startdate}</div>
          <div className={`grid-item-normal row-with-gap `}>{vehicle.enddate}</div>
          <div className="grid-item-normal row-with-gap"  >{vehicle.color}</div>





          <div className="grid-item-bold">Payment</div>
          <div className="grid-item-normal">
            {vehicle.requires_payment == 1 ? (
              <div className="xbutton-grid">
                <button className="btnxs btn-primary" style={{ width: "80%" }}
                  onClick={() => handlePaymentClick(vehicle)}>
                  Pay Now
                </button>
              </div>
            ) : vehicle.requires_payment == 2 ? (
              <div className="grid-item-bold">Paid</div>
            ) : (
              <div className="grid-item-bold">Free</div>
            )}
          </div>
          <div className="grid-item-normal " >

            {getVehicleActiveStatusBoolean(vehicle) ? (
              <div style={{ backgroundColor: "#16A34A", color: "white", padding: "3px", display: "inline-block" }}>Active</div>) :
              ("Not Active")
            }
          </div>
          {/* <div><b>{vehicle.carownertype}</b></div> */}

          {/* {role === 'admin' || role === 'owner'  &&  (
             <div className="full-row-left" style={{marginTop:"5px"}}>
               Role: {vehicle.createdbyrole}  &nbsp; cbt: {vehicle.createdbytype} &nbsp; multi: {vehicle.multiday}
           </div>

          )} */}


         

           {/* <div className="full-row-firsttwo">
            {getVehicleActiveStatusBoolean(vehicle) && (vehicle.carownertype !== 'renter' && vehicle.carownertype !== 'dayuseonly') && (
               <button className="btnxs btn-default" style={{marginRight:"10px"}}
                  onClick={() => handleMakeInactive(vehicle)}>
                 Make Inactive
                </button>) 
            }
            </div> */}
            <div className="grid-item-bold" style={{marginTop:"5px"}}>&nbsp;</div>
            <div className="grid-item-bold" >&nbsp;</div>

             {localStorage.getItem('logonType') === 'admin' && (
            <>
              <div className="grid-item-bold" style={{ marginTop: "5px" }}>
                Role
              </div>
              <div className="grid-item-normal " style={{ marginTop: "5px" }}>
                {vehicle.createdbyrole.charAt(0).toUpperCase() + vehicle.createdbyrole.slice(1)}
              </div>
              <div className="grid-item-normal " style={{ marginTop: "5px" }}>
               &nbsp;
                </div>
            </>
          )}




          {/* {(vehicle.day_use_only === 1) && "DAY PASS"}   &nbsp; {vehicle.createdbytype} - {vehicle.carownertype} 
            - {vehicle.createdbytype} - {vehicle.carownertype}
              Role: {vehicle.createdbyrole}  &nbsp; cbt: {vehicle.createdbytype} &nbsp; multi: {vehicle.multiday} - {vehicle.carownertype} 
               &nbsp;Type: {vehicle.carownertype}
            */}


        </div>
      ))}
    </div>


  );
}

/*
 <div className="standard-table-cell"> {vehicle.requires_payment} 
              {vehicle.requires_payment == 1 ? "B" : getVehicleActiveStatusBoolean(vehicle) ? "Yes" : "No"}
            </div>


              {vehicle.requires_payment == 1 ? "Button" : getVehicleActiveStatusBoolean(vehicle) ? "Yes" : "No"}
*/
