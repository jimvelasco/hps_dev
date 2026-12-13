import React from "react";
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faArrowUp } from '@fortawesome/free-solid-svg-icons';
import { faSquareCheck,faSquare } from '@fortawesome/free-regular-svg-icons';

export default function VehiclesTableUpdate({ vehicles, role, sortColumn, sortDirection, handleSort, handleDetailsClick, 
  handlePaymentClick, getVehicleActiveStatusBoolean, utcDateOnly,handleMakeInactive }) {
  //  console.log('role in VehiclesGrid:', role);
  let flag = 'update';
  return (
    <div className="owner-vehicles-table-panel">

      <div className="vehicles-table-owner">
        <>
          {/* <div className="standard-table-header" style={{ cursor: "pointer" }} onClick={() => handleSort("owner")}>
              <span style={{ textDecoration: "underline", display: "inline-flex", alignItems: "center", gap: "5px" }}>
                Owner Name {sortColumn === "owner" ? (sortDirection === "asc" ? "▲" : "▼") : ""}
              </span>
            </div> */}
          <div className="standard-table-header" style={{
            textDecoration: "underline",
            cursor: "pointer"
          }} onClick={() => handleSort("owner")}>
            Name
            {sortColumn === "owner" && (
              <FontAwesomeIcon
                icon={faArrowUp}
                style={{ transform: sortDirection === "desc" ? "rotate(180deg)" : "none" }}
              />
            )}
          </div>

            <div className="standard-table-header" style={{
            textDecoration: "underline",
            cursor: "pointer"
          }} onClick={() => handleSort("unit")}>
            Unit
            {sortColumn === "unit" && (
              <FontAwesomeIcon
                icon={faArrowUp}
                style={{ transform: sortDirection === "desc" ? "rotate(180deg)" : "none" }}
              />
            )}
          </div>

          


           <div className="standard-table-header" style={{
            textDecoration: "underline",
            cursor: "pointer"
          }} onClick={() => handleSort("ownertype")}>
            Type
            {sortColumn === "ownertype" && (
              <FontAwesomeIcon
                icon={faArrowUp}
                style={{ transform: sortDirection === "desc" ? "rotate(180deg)" : "none" }}
              />
            )}
          </div>

           <div className="standard-table-header" style={{
            textDecoration: "underline",
            cursor: "pointer"
          }} onClick={() => handleSort("plate")}>
            Plate
            {sortColumn === "plate" && (
              <FontAwesomeIcon
                icon={faArrowUp}
                style={{ transform: sortDirection === "desc" ? "rotate(180deg)" : "none" }}
              />
            )}
          </div>

          <div className="standard-table-header" style={{
            textDecoration: "underline",
            cursor: "pointer"
          }} onClick={() => handleSort("active")}>
            Active
            {sortColumn === "active" && (
              <FontAwesomeIcon
                icon={faArrowUp}
                style={{ transform: sortDirection === "desc" ? "rotate(180deg)" : "none" }}
              />
            )}
          </div>


          {/* <div className="standard-table-header ">Type</div> */}

          <div className="standard-table-header ">&nbsp;</div>




          <div className="standard-table-header ">Vehicle</div>
          <div className="standard-table-header ">Make</div>
          <div className="standard-table-header ">Model</div>

         
          {/* <div className="standard-table-header" style={{ cursor: "pointer" }} onClick={() => handleSort("plate")}>
              <span style={{ textDecoration: "underline", display: "inline-flex", alignItems: "center", gap: "5px" }}>
                Plate {sortColumn === "plate" ? (sortDirection === "asc" ? "▲" : "▼") : ""}
              </span>
            </div> */}

          <div className="standard-table-header" style={{
            textDecoration: "underline",
            cursor: "pointer"
          }} onClick={() => handleSort("enddate")}>
            Checkout
            {sortColumn === "enddate" && (
              <FontAwesomeIcon
                icon={faArrowUp}
                style={{ transform: sortDirection === "desc" ? "rotate(180deg)" : "none" }}
              />
            )}
          </div>

          {/* <div className="standard-table-header " style={{ cursor: "pointer" }} onClick={() => handleSort("enddate")}>
              <span style={{ textDecoration: "underline", display: "inline-flex", alignItems: "center", gap: "5px" }}>
                Check Out {sortColumn === "enddate" ? (sortDirection === "asc" ? "▲" : "▼") : ""}
              </span>
            </div> */}
         
          {/* <div className="standard-table-header " style={{ cursor: "pointer" }} onClick={() => handleSort("active")}>
              <span style={{ textDecoration: "underline", display: "inline-flex", alignItems: "center", gap: "5px" }}>
                Active {sortColumn === "active" ? (sortDirection === "asc" ? "▲" : "▼") : ""}
              </span>
            </div> */}

 {/* <div className="standard-table-header ">HC</div> */}

          <div className="standard-table-header" style={{
            textDecoration: "underline",
            cursor: "pointer"
          }} onClick={() => handleSort("handicapped")}>
            HC
            {sortColumn === "handicapped" && (
              <FontAwesomeIcon
                icon={faArrowUp}
                style={{ transform: sortDirection === "desc" ? "rotate(180deg)" : "none" }}
              />
            )}
          </div>
          <div className="standard-table-header ">Payment</div>
        </>

        {vehicles.map((vehicle, index) => (
          <div key={vehicle._id || index} className="standard-table-row">
            <div className="standard-table-cell">
              {vehicle.carowner_lname}, {vehicle.carowner_fname}
            </div>
             <div className="standard-table-cell "> {vehicle.unitnumber}</div>
            <div className="standard-table-cell">{vehicle.carownertype ? vehicle.carownertype.charAt(0).toUpperCase() + vehicle.carownertype.slice(1) : ""}</div>

              <div  className="standard-table-cell">
              <button className="btnxsa btn-secondary"
                onClick={() => handleDetailsClick(vehicle)}>
                {vehicle.plate + (vehicle.plate_state ? ` (${vehicle.plate_state})` : "")}
              </button>
            </div>
  <div className="standard-table-cell ">
              {getVehicleActiveStatusBoolean(vehicle) ? <span className="spanhighlightyes">Yes</span> : <span className="spanhighlightno">No</span>}
            </div>

            <div className="standard-table-cell ">
              {getVehicleActiveStatusBoolean(vehicle) && (vehicle.carownertype !== 'renter' && vehicle.carownertype !== 'dayuseonly') && (
               <button className="btnxs btn-default" style={{ width: "100%" }}
                  onClick={() => handleMakeInactive(vehicle)}>
                 Make Inactive
                </button>) 
            }
              </div>
            <div className="standard-table-cell ">{vehicle.vehicle_type}</div>
            <div className="standard-table-cell ">{vehicle.make}</div>
            <div className="standard-table-cell ">{vehicle.model}</div>

          

            {/* <div className="standard-table-cell">{vehicle.plate + (vehicle.plate_state ? ` (${vehicle.plate_state})` : "")}</div> */}

            <div className="standard-table-cell ">{vehicle.enddate}</div>
             {/* <div className="standard-table-cell ">{vehicle.enddate}</div> */}
          

            {/* <div className="standard-table-cell">
                {vehicle.requires_payment == 1 ? (
                  <b>Pay Now</b>
                ) : vehicle.requires_payment == 2 ? (<b>Paid</b>) : (<b>Free</b>)}
              </div> */}

            <div className="standard-table-cell " >
              {vehicle.handicapped === 1 ? (
                <FontAwesomeIcon
                  icon={faSquareCheck}
                />
              ) : (
                <FontAwesomeIcon
                  icon={faSquare}
                />
              )}
            </div>



            {vehicle.requires_payment == 1 ? (
              <div className="xbutton-grid" style={{ marginTop: "5px",marginRight:"5px" }}>
                <button className="btnxsx btn-primaryx"
                  onClick={() => handlePaymentClick(vehicle)}>
                  Pay Now
                </button>
              </div>
            ) : vehicle.requires_payment == 2 ? (
              <div className="standard-table-cell ">
              <div className="grid-item-bold">Paid</div></div>
            ) : (
               <div className="standard-table-cell ">
              <div className="grid-item-bold">Free</div></div>
            )}

          </div>
        ))}
      </div>
    </div>
  );
}
