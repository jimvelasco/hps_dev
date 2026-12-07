import React from "react";
import { getVehicleTypeGroups, getMaxEnddateOfVehicles, getMinStartdateOfVehicles } from "./vehicleHelpers";
import { useHoaContactPhoneNumber, getHoaContactPhoneNumber } from "./hoaHelpers";


export const vehicleMessageHelper = (createdfrom, vehicles, unit, pincodeAction, hoa) => {
  let unitParkingLimit = Number(unit.parking_allowed_owner);
  let daypassesallowed = Number(unit.daypasses_allowed_owner);
  if (localStorage.getItem('logonType') === 'tenant') {
     unitParkingLimit = Number(unit.parking_allowed_tenant);
     daypassesallowed = Number(unit.daypasses_allowed_tenant);

  }
  const veh_grp_ary = getVehicleTypeGroups(vehicles);
 // console.log('daypassesallowed',daypassesallowed)
 //console.log('vmh veh_grp_ary', veh_grp_ary)
  // console.log('veh_grp_ary.nonownervehs.array', veh_grp_ary.nonownervehs.array)
  // console.log('veh_grp_ary.rentervehs.array', veh_grp_ary.rentervehs.array)
  const maxenddateofgroup = getMaxEnddateOfVehicles(veh_grp_ary.nonownervehs.array);
  const minstartdaterenters = getMinStartdateOfVehicles(veh_grp_ary.rentervehs.array);


  const minstartdateofgroup =  getMinStartdateOfVehicles (veh_grp_ary.nonownervehs.array);
  const maxenddaterenters = getMaxEnddateOfVehicles(veh_grp_ary.rentervehs.array);

  // console.log('maxenddateofgroup',maxenddateofgroup)
  // console.log('minstartdaterenters',minstartdaterenters)

  // console.log('minstartdateofgroup',minstartdateofgroup)
  // console.log('maxenddaterenters',maxenddaterenters)

  const phonetocall = ""; //getHoaContactPhoneNumber(hoa,"pm_renter");
  const maxTenantTemplates = 2;
  let overlapbump = 0;

 // console.log('vehicles from helper',vehicles)

 // console.log('vehicleMessageHelper createdfrom',createdfrom)


  const formatLocalDate = (date) => `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;

 let todayStr = formatLocalDate(new Date());
  if (maxenddateofgroup === null && minstartdaterenters === null) {
    overlapbump = 0;
  }
  if (maxenddateofgroup !== null && maxenddaterenters === null) {
    if (maxenddateofgroup === todayStr) {
      overlapbump = 1;
    }
  }
  if (maxenddateofgroup === minstartdaterenters) {
    overlapbump = 1;
  }



   if (minstartdateofgroup === null && maxenddaterenters === null) {
    overlapbump = 0;
  }
  if (minstartdateofgroup !== null && maxenddaterenters === null) {
    if (minstartdateofgroup === todayStr) {
      overlapbump = 1;
    }
  }
  if (minstartdateofgroup === maxenddaterenters) {
    overlapbump = 1;
  }

  // console.log('maxenddateofgroup', maxenddateofgroup)
  // console.log('minstartdaterenters', minstartdaterenters)
  //  console.log('todayStr', todayStr)
  //  console.log('overlapbump', overlapbump)
  //  console.log('we are here with pincode action',pincodeAction)

 //console.log('pincodeAction',pincodeAction)

  // this gets called from renter vehicles with pincode associated with dayuseonly is used
  // if (pincodeAction === 'dayuseonly' ) {
  //   if (veh_grp_ary.dayusemultivehs.count >= daypassesallowed) {
  //     return (<>You are not allowed more <br /> Day Passes than<br />  {daypassesallowed} <br /> If issues, 
  //     first contact person that <br />provided 
  //       Unit/PIN or HOA Management<br />{phonetocall}</>);
  //   }
  //   return null;
  // }

// owner vehicles when add vehicle is hit with active daypass
  //  if (veh_grp_ary.dayusemultivehs.count >= daypassesallowed) {
  //     return (<>You are not allowed more <br /> daypasses than allowed<br />  {daypassesallowed} <br /> If issues, first contact person that <br />provided 
  //       Unit/PIN or HOA Management<br />{phonetocall}</>);
  //   }


// message from owner vehicles add vehicle button when renter in unit.  also message appears on other side when str vehicles exceeded
  // if (veh_grp_ary.rentervehs.count >= unitParkingLimit + overlapbump + veh_grp_ary.dayusemultivehs.count) {
  //   return (<>You are not allowed more  <br />parking than allowed {unitParkingLimit}.<br />If issues, first contact person that provided <br />
  //     Unit/PIN or HOA Management.< br />There may be renters in the unit. {phonetocall}
  //   </>);
  // }

// rentervehicles when add button selected and there are two active owner vehicles. 
// we dont have this on the owners side because we don't know what parking type they have picked until there is a form
  // console.log('veh_grp_ary.allactivevehs.count',veh_grp_ary.allactivevehs.count)
  // console.log('unitParkingLimit',unitParkingLimit)
  // console.log('overlapbump ',overlapbump)
  // console.log(' veh_grp_ary.dayusemultivehs.count', veh_grp_ary.dayusemultivehs.count)

   if (pincodeAction === 'dayuseonly' ) {
    if (veh_grp_ary.dayusemultivehs.count >= daypassesallowed) {
      return (<>Day Pass limit reached.<br />You are allowed {daypassesallowed} Day Passes.<br /> 
      Contact the person that <br />provided 
        Unit/PIN or HOA Management.</>);
    }
    // if (veh_grp_ary.tenantvehs.count > 0) {
    //   return ( <>There is a Tenant in the unit.<br />If issues, contact your  <br />rental manager or HOA Management.</>);
    // }
    return null;
  }


 if (createdfrom === 'rentervehicles' && veh_grp_ary.tenantvehs.count > 0 ) {
      return ( <>There is a Tenant in the unit.<br />If issues, contact your  <br />rental manager or HOA Management.</>);
  }

   if (createdfrom === 'rentervehicles' && veh_grp_ary.rentervehs.count >= unitParkingLimit ) {
      return (<>You are not allowed more <br />parking than allowed<br />  {unitParkingLimit}< br /> If issues, first contact the person who provided
        the Unit/PIN <br />or contact HOA Management.</>);
  }

 if (createdfrom === 'xrentervehicles' && veh_grp_ary.nonownervehs.count > 0 + overlapbump) {
      return ( <>There is a Owner in the unit.<br />If issues, contact your  <br />rental manager or HOA Management.</>);
  }
  // if (createdfrom === 'rentervehicles' && veh_grp_ary.allactivevehs.count >= unitParkingLimit + overlapbump + veh_grp_ary.dayusemultivehs.count) {
  //     return (<>You are not allowed more <br />parking than allowed<br />  {unitParkingLimit}< br /> If issues, first contact the person who provided
  //       the Unit/PIN <br />or contact HOA Management.< br />{phonetocall}</>);
  // }

   if (createdfrom === 'ownervehicles' && localStorage.getItem('logonType') === 'tenant' && veh_grp_ary.tenantvehs.count >= unitParkingLimit ) {
      return (<>You are not allowed more <br />parking than allowed<br />  {unitParkingLimit}< br /> If issues, first contact the person who provided
        the Unit/PIN <br />or contact HOA Management.< br />{phonetocall}</>);
  }

  if (createdfrom === 'ownervehicles' && localStorage.getItem('logonType') === 'tenant' && veh_grp_ary.tenantvehsany.count >= maxTenantTemplates ) {
      return (<>You are not allowed more than <br />  {maxTenantTemplates} < br /> tenant vehicle templates.</>);
  }

 

  //  if (veh_grp_ary.allactivevehs.count >= unitParkingLimit + overlapbump + veh_grp_ary.dayusemultivehs.count) {
  //   if (veh_grp_ary.ownervehs.count > 0) {
  //     return (<>You are not allowed more <br />parking than allowed<br />  {unitParkingLimit}< br /> If issues, first contact the person who provided
  //       the Unit/PIN <br />or contact HOA Management.< br />There may be an owner in the unit.</>);
  //   } else {
  //     return (<>You are not allowed more <br />parking than allowed<br />  {unitParkingLimit}< br /> If issues, first contact the person who provided
  //       the Unit/PIN <br />or contact HOA Managementxx.< br />{phonetocall}</>);
  //   }
  // }

  // if (veh_grp_ary.ownervehs.count >= unitParkingLimit + overlapbump) {
  //   return (<> There may be an owner in the unit.<br />
  //     If issues, first contact person that provided <br />
  //     Unit/PIN or HOA Management.bb< br />{phonetocall}</>);
  // }
  
  // if (allActiveCount >= (unitParkingLimit + overlapbump + containsDaypassCount)) {
  //   return (<>You are not allowed to have <br />more active vehicles than<br />
  //     your parking allowance: {unitParkingLimit}. <br /><br />
  //     CALL THE OWNER OR ADMIN</>);
  // }
  return null;
};
