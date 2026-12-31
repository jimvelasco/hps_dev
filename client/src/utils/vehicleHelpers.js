

export const getVehicleActiveStatusBoolean = (element) => {

  const todayUTC = new Date(); // "2025-12-03"
  const todayStr = formatLocalDate(todayUTC);

  //const mongoDateIn = new Date(element.checkin);
  const mongoDateInStr = element.startdate;
  // const mongoDate = new Date(element.checkout);
  const mongoDateOutStr = element.enddate;

 

  if (mongoDateInStr > todayStr && mongoDateOutStr > todayStr) {
    //  console.log('getVehicleActiveStatusBoolean rvalue is true',mongoDateInStr,mongoDateStr,todayStr);
    
    return false;
  }
  if (mongoDateOutStr >= todayStr) {
    //  console.log('getVehicleActiveStatusBoolean rvalue is true',mongoDateInStr,mongoDateStr,todayStr);
    return true;
  }
 


  else {
    // console.log('getVehicleActiveStatusBoolean rvalue is false')

    return false;
  }
}


export const getVehicleActiveStatusBooleanAdmin = (element) => {

  const todayUTC = new Date(); // "2025-12-03"
  const todayStr = formatLocalDate(todayUTC);
  const mongoDateInStr = element.startdate;
  const mongoDateOutStr = element.enddate;

   if (mongoDateInStr === mongoDateOutStr && mongoDateOutStr >= todayStr) {
    return true;
  }
  if (mongoDateInStr > todayStr && mongoDateOutStr > todayStr) {
    return false;
  }
  if (mongoDateOutStr >= todayStr) {
    return true;
  }
  else {
    return false;
  }
}

const formatLocalDate = (date) => `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;

// this is the filter used on OwnerVehicles when in admin mode
export const handleFilterApply = (vehicles, filterType, parkingTypes) => {
//  console.log('handleFilterApply',vehicles.filter(v => v.carownertype === 'renter'))
  if (filterType === "renter") {
    const rary =  vehicles.filter(vehicle => vehicle.carownertype === "renter" && getVehicleActiveStatusBooleanAdmin(vehicle));
  //  console.log('rary',rary)
    return rary; //vehicles.filter(vehicle => vehicle.carownertype === "renter" && getVehicleActiveStatusBoolean(vehicle));
  }
   if (filterType === "handicapped") {
    return vehicles.filter(vehicle => vehicle.handicapped === 1);
  }
  if (filterType === "all" || (filterType !== "dayuseonly" && !parkingTypes?.some(type => type.value === filterType))) {
    return vehicles;
  }
  return vehicles.filter(vehicle => vehicle.carownertype === filterType);
};


const getVehicleActiveStatusBoolean2 = (sdate, edate) => {
  const todayUTC = new Date(); // "2025-12-03"
  //const todayStr = todayUTC.toISOString().split('T')[0]; 
  const todayStr = formatLocalDate(todayUTC);

  //const mongoDateIn = new Date(sdate);
  const mongoDateInStr = sdate; //formatLocalDate(new Date(sdate)); //utcDateOnly(mongoDateIn);
  //const mongoDate = new Date(edate);
  const mongoDateOutStr = edate; //formatLocalDate(new Date(edate));

  //console.log('vhelper use formatLocalDate', mongoDateInStr, mongoDateOutStr, todayStr);

  if (mongoDateInStr == todayStr && mongoDateOutStr == todayStr) {
    return true;
  }

  if (mongoDateInStr > todayStr && mongoDateOutStr > todayStr) {
    return false;
  }
  if (mongoDateOutStr >= todayStr) {
    return true;
  }
  else {
    return false;
  }
}


export const getCountOfRenterVehiclesWithStartdate = (vehicles, startdate) => {
  return vehicles.filter(vehicle => vehicle.startdate === startdate).length;
};
export const getCountOfRenterVehiclesWithEnddate = (vehicles, enddate) => {
  return vehicles.filter(vehicle => vehicle.enddate === enddate).length;
};

const getEnddateIsTodayCount = (vehicles) => {
 // console.log('vehicles',vehicles)
  const todayStr = formatLocalDate(new Date());
  return vehicles.filter(vehicle => vehicle.enddate === todayStr).length;
};

export const getVehicleIsActiveTodayBoolean = (element) => {

  const todayUTC = new Date();
  const todayStr = formatLocalDate(todayUTC);
  const mongoDateStr = element.enddate;
  if (mongoDateStr == todayStr) {
    return true;
  } else {
    return false;
  }
}

// JJVFIX on 10242026 I decided that the utcDateOnly should return a date based on local year etc
export const utcDateOnly = (isoStr) => {
  //console.log('')
  //console.log('isoStr',isoStr)
  if (typeof isoStr === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(isoStr)) {
    return isoStr;
  }
  const d = new Date(isoStr);
   // console.log('d',d)
    const fdate =  formatLocalDate(d);
    // `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
   // console.log('fdate',fdate)
    //  const formatLocalDate = (date) => `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;


  // return `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, '0')}-${String(d.getUTCDate()).padStart(2, '0')}`;
  return fdate; //`${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

export const formatPhoneNumber = (phone) => {
  phone = phone.replace(/\D/g, '');
  return phone.replace(/(\d{3})(\d{3})(\d{4})/, '($1) $2-$3');
}




// *********** THIS IS THE METHOD THAT GETS CALLED 
// *********** THIS IS THE METHOD THAT GETS CALLED 
// *********** THIS IS THE METHOD THAT GETS CALLED 





export const okToAddUnitVehicle = (formvehicle, vehiclearray, ownerOfUnit, vehicleId, unit, createdfrom, pincodeAction) => {
  const formsdate = formvehicle.startdate;
  const formedate = formvehicle.enddate;
  const veh_grp_ary = getVehicleTypeGroups(vehiclearray, false);
  const todayString = formatLocalDate(new Date())
   // console.log('okToAddUnitVehicle veh_grp_ary',veh_grp_ary);
//   console.log('vehiclearray',vehiclearray);

  const maxenddateofgroup = getMaxEnddateOfVehicles(veh_grp_ary.ownervehs.array);
  const minstartdaterenters = getMinStartdateOfVehicles(veh_grp_ary.rentervehs.array);
  const minstartdateofgroup =  getMinStartdateOfVehicles (veh_grp_ary.ownervehs.array);
  const maxenddaterenters = getMaxEnddateOfVehicles(veh_grp_ary.rentervehs.array);
  const enddateIsTodayCount = getEnddateIsTodayCount(veh_grp_ary.rentervehs.array);
  const enddateIsTodayCountOwner = getEnddateIsTodayCount(veh_grp_ary.ownervehs.array);

  

   let overlapbump = 0;
     if (maxenddateofgroup === formsdate) { // renter adds a records when owner is there
      overlapbump = 1;  //veh_grp_ary.rentervehs.count === 0 ? 1 : 2 ;
      if (createdfrom === 'ownervehicles') {
        overlapbump = 0;
      }
    //  console.log('init',createdfrom,'1',overlapbump)
     } 
      if (minstartdateofgroup === formedate) { //?
      overlapbump = 0;
    //  console.log('init',createdfrom,'2',overlapbump)
     }
    if (maxenddaterenters === formsdate) {  // owner want to add vehicle when renters are still there end of stay
      overlapbump = 1;
   //   console.log('init',createdfrom,'3',overlapbump)
     }
      if (minstartdaterenters === formedate) {  // owner wants to add vehicle when renters are still there beginning of stay
      overlapbump = 1;  //getCountOfRenterVehiclesWithStartdate(veh_grp_ary.rentervehs.array, formedate); //1;
   //   console.log('init',createdfrom,'4',overlapbump)
    }
  //  console.log('init',createdfrom,'XX',overlapbump)

    //  if (overlapbump === 0) {
    //   console.log('bump NOT found')
    //   let todaystr = formatLocalDate(new Date());
    //    overlapbump = getCountOfRenterVehiclesWithEnddate(veh_grp_ary.rentervehs.array, todaystr); //1;
    //  }

     

  // console.log('')

  // console.log('created from',createdfrom)

  // console.log('maxenddateofgroup',maxenddateofgroup,'formsdate',formsdate)
  // console.log('minstartdateofgroup',minstartdateofgroup,'formedate',formedate)

  // console.log('maxenddaterenters',maxenddaterenters,'formsdate',formsdate)
  // console.log('minstartdaterenters',minstartdaterenters,'formedate',formedate)

  //  console.log('overlapbump',overlapbump)
  
  // console.log('enddateIsTodayCount',enddateIsTodayCount)

  // console.log('')



 
 
  const allActiveVehiclesCount =  veh_grp_ary.allactivevehs.count; //allActiveVehicles.length;

   let tenantTemplatesAllowed = Number(unit.parking_allowed_tenant);

   let maxactiveallowed = Math.max(unit.parking_allowed_owner ?? 0, unit.parking_allowed_tenant ?? 0);


 // console.log('maxactiveallowed',maxactiveallowed)
//  console.log('tenantTemplatesAllowed',tenantTemplatesAllowed)

  let maxdayuse = unit.daypasses_allowed_owner;
  if (localStorage.getItem('logonType') === 'tenant') {
   // maxactiveallowed = unit.parking_allowed_tenant;
    maxdayuse = unit.daypasses_allowed_tenant
  }

  let irpflag = 0;
  let dates_span_today = getVehicleActiveStatusBoolean2(formsdate, formedate);  // if dates are equal it will return true if they are today

  let msgType = 0;
  let robj = { oktoadd: false, rpflag: irpflag, currentVehicle: null, msgType: 0 };
 
 // console.log('free parking for unit is', freeparkinglimit);


    // this is run for blank vehicle records (new vehicles)
  // console.log('formvehicle okToAddUnitVehicle either',formvehicle);
    let formdayusecnt = 0;
    if (createdfrom === 'ownervehicles' && formvehicle.day_use_only === 1) {
      formdayusecnt = 1;
    }
    if (createdfrom === 'rentervehicles' && formvehicle.day_use_only === 1) {
      formdayusecnt = 1;
    }

    

    //  if (veh_grp_ary.rentervehs.count >= freeparkinglimit) {
    //   irpflag = 0; // would be 1 if payment implemeted
    //  }
   
    let parkingLimitInventory = Number(unit.inventory_allowed_owner);

/********************************************************** */
/* OWNER VEHICLES                                           */
/********************************************************** */


  if (createdfrom === 'ownervehicles') {

     maxactiveallowed = unit.parking_allowed_owner 
     maxdayuse = unit.daypasses_allowed_owner;
      if (localStorage.getItem('logonType') === 'tenant') {
        maxactiveallowed = unit.parking_allowed_tenant;
        maxdayuse = unit.daypasses_allowed_tenant
      }

    let dayuseonly_vehicle = false;
    if (unit.day_use_only === 1 || formvehicle.carownertype === 'dayuseonly') {
      // console.log('ov we have a daypass vehicle')
      // console.log('ov unit.day_use_only', unit.day_use_only)
      // console.log('ov formvehicle.carownertype', formvehicle.carownertype)
      dayuseonly_vehicle = true;
    }


    if (!vehicleId) {

     //  console.log('ownervehicles dates_span_today',dates_span_today,formdayusecnt,maxdayuse,veh_grp_ary)

/********************************************** */
/* OWNER VEHICLES  !date_span_today             */
/********************************************** */
      if (!dates_span_today) {
        console.log('dates DO NOT span today');

        if (formvehicle.carownertype === 'tenant' && veh_grp_ary.tenantvehsany.count >= tenantTemplatesAllowed) {
          console.log('fail 1');
          robj = { oktoadd: false, rpflag: irpflag, currentVehicle: null, msgType: 16};  // owner may have only x tenant templates
          return robj;
        }
        console.log('we are here')
        robj = { oktoadd: true, rpflag: irpflag, currentVehicle: null, msgType: 0 };
        return robj;
      }

/************************************************ */
/* OWNER VEHICLES   date_span_today               */
/************************************************ */
      if (dates_span_today) {
        // console.log('dates DO span today maxdayuse',maxdayuse);
        //  console.log('veh_grp_ary.dayusemultivehs.count',veh_grp_ary.dayusemultivehs.count);
        //  console.log('maxactiveallowed',maxactiveallowed);
        //   console.log('veh_grp_ary.nontenantvehs.count',veh_grp_ary.nontenantvehs.count);

        if (dayuseonly_vehicle) {  //means we passed in a dayuseonly form
          console.log('HERE WE ARE dstoday rv')
          if (veh_grp_ary.dayusemultivehs.count >= maxdayuse ) {
            robj = { oktoadd: false, rpflag: irpflag, currentVehicle: null, msgType: 3 };  // day pass limit reached
            return robj;
          } else {
             robj = { oktoadd: true, rpflag: irpflag, currentVehicle: null, msgType: 0 };
            return robj;
          }
        }

        //  if (formvehicle.carownertype === 'tenant' ) { 
        //   console.log('fail 2a');
        //   robj = { oktoadd: false, rpflag: irpflag, currentVehicle: null, msgType: 17 };  // cannot have a an active tenant template
        //   return robj;
        // }

         if (formvehicle.carownertype === 'tenant' ) { 
           maxactiveallowed = unit.parking_allowed_tenant;
         }

      

        if (formvehicle.carownertype === 'tenant' && (veh_grp_ary.tenantvehsany.count) >= tenantTemplatesAllowed) { // active or not
          console.log('fail 2');
          robj = { oktoadd: false, rpflag: irpflag, currentVehicle: null, msgType: 16 };  // owner may have only x tenant templates
          return robj;
        }
       // if (formvehicle.carownertype === 'tenant' && (veh_grp_ary.nontenantvehs.count) >= maxactiveallowed) { // family friends owner etc ,no renters or daypass
        if (formvehicle.carownertype === 'tenant' && (veh_grp_ary.nontenantvehs.count) > 0) { // family friends owner etc ,no renters or daypass
          console.log('fail 22');
          robj = { oktoadd: false, rpflag: irpflag, currentVehicle: null, msgType: 11 };  // owner in unit
          return robj;
        }

        if (veh_grp_ary.tenantvehs.count > 0 && formvehicle.carownertype !== 'tenant') {
          console.log('fail 3');
          robj = { oktoadd: false, rpflag: irpflag, currentVehicle: null, msgType: 8 };  // tenant in unit
          return robj;
        }
      //  console.log('veh_grp_ary.rentervehs.count',veh_grp_ary.rentervehs.count,'enddateIsTodayCount',enddateIsTodayCount)

        if (veh_grp_ary.rentervehs.count - enddateIsTodayCount > 0 ) {  // minus renters that are going to leave but are active
          console.log('fail 4');
          robj = { oktoadd: false, rpflag: irpflag, currentVehicle: null, msgType: 6 };  // renter in unit
          if (formedate <= minstartdaterenters) {
             robj = { oktoadd: true, rpflag: irpflag, currentVehicle: null, msgType: 0 };
          }
          return robj;
        }

         if (veh_grp_ary.ownervehs.count > 0 && formvehicle.carownertype === 'tenant') {  // overlap with owner if in unit
           if (formsdate === maxenddateofgroup) {
               robj = { oktoadd: true, rpflag: irpflag, currentVehicle: null, msgType: 0 };            
           } else {
            console.log('fail 297')
            robj = { oktoadd: false, rpflag: irpflag, currentVehicle: null, msgType: 11 };  // owner in unit
          }
          return robj;
        }

       
// console.log('372 formsdate',formsdate)
// console.log('formedate',formedate)
// console.log('minstartdaterenters',minstartdaterenters)

         if (formsdate < minstartdaterenters && formedate > minstartdaterenters) { //JJVFIX why?  this is when renter is about to leave.  form dates
                                                                                   // cannot overlap min start date of renters 
           robj = { oktoadd: false, rpflag: irpflag, currentVehicle: null, msgType: 6 };  // renter in unit
          return robj;
         }

        let left = veh_grp_ary.allactivevehs.count - enddateIsTodayCount;
       // let right = (maxactiveallowed + veh_grp_ary.dayusemultivehs.count + overlapbump);
        let right = (maxactiveallowed + veh_grp_ary.dayusemultivehs.count);

         console.log('left',left,'right',right)

        if (left >= right) {
           console.log('fail 55');
          robj = { oktoadd: false, rpflag: irpflag, currentVehicle: null, msgType: 2 };  // max allowd reached
          return robj;
        } else 
          {
         
          robj = { oktoadd: true, rpflag: 0, currentVehicle: null, msgType: 0 };
          return robj;
        }
      }


      robj = { oktoadd: true, rpflag: irpflag, currentVehicle: null, msgType: 0 };
      return robj;
    }

    //else {

    // VEHICLE ID EXISTS OWNER VEHICLES


    let theCurrentVehicleAry = vehiclearray.filter(v => v._id === vehicleId);
    let theCurrentVehicle = theCurrentVehicleAry[0];
    let is_vehicle_active = theCurrentVehicle.calculatedActiveFlag === true;
    let is_day_use_vehicle = theCurrentVehicle.day_use_only === 1;
    const maxdayusemulti = 2;
    let requirespayment = theCurrentVehicle.requires_payment;
  
/********************************************************* */
/* OWNER VEHICLES  is_vehicle_active && dates_span_today   */
/********************************************************* */
    if (is_vehicle_active && dates_span_today) {
       if (is_day_use_vehicle) {
   //     console.log('it is a day use vehicle')
        if (formvehicle.startdate !== formvehicle.enddate && theCurrentVehicle.multiday === 0) {
          robj = { oktoadd: false, rpflag: irpflag, currentVehicle: theCurrentVehicle, msgType: 10 }; // day pass startdate enddate must be same
          return robj;
        }
          robj = { oktoadd: true, rpflag: irpflag, currentVehicle: theCurrentVehicle, msgType: 0};
          return robj;
       }
         if (theCurrentVehicle.carownertype === 'tenant' ) { 
           maxactiveallowed = unit.parking_allowed_tenant;
         }
       
     

      //  console.log('IS ACTIVE AND DATES SPAN TODAY')


        if (veh_grp_ary.tenantvehs.count > 0  && formvehicle.carownertype !== 'tenant') {
          console.log('fail 111');
          robj = { oktoadd: false, rpflag: irpflag, currentVehicle: theCurrentVehicle, msgType: 8 };  // tenant in unit
          return robj;
        }

      if (veh_grp_ary.ownervehs.count > 0 && theCurrentVehicle.carownertype === 'tenant') {
        if (formsdate === maxenddateofgroup) { // overlap with owner
          robj = { oktoadd: true, rpflag: irpflag, currentVehicle: theCurrentVehicle, msgType: 0 };
        } else {
          console.log('fail 439')
          robj = { oktoadd: false, rpflag: irpflag, currentVehicle: theCurrentVehicle, msgType: 11 };  // owner in unit
        }
        return robj;
      }

      

// this finds active renters in there
       if (veh_grp_ary.rentervehs.count - enddateIsTodayCount > (0)) {
           console.log('fail 222');
          robj = { oktoadd: false, rpflag: irpflag, currentVehicle: theCurrentVehicle, msgType: 6 }; // renter in unit
           if (formedate <= minstartdaterenters) {  // allow overlap
             robj = { oktoadd: true, rpflag: irpflag, currentVehicle: null, msgType: 0 };
          }
           return robj;
        }

        

          if (formsdate < minstartdaterenters && formedate > minstartdaterenters) { // JJVFIX why?
           robj = { oktoadd: false, rpflag: irpflag, currentVehicle: theCurrentVehicle, msgType: 6 };  // renter in unit
          return robj;
         }

        // console.log('453 veh_grp_ary.allactivevehs.count',veh_grp_ary.allactivevehs.count)
        // console.log('maxactiveallowed',maxactiveallowed)
        // console.log('veh_grp_ary.dayusemultivehs.count', veh_grp_ary.dayusemultivehs.count)
        // console.log('overlapbump NOT USED',overlapbump)
        // console.log('enddateIsTodayCount',enddateIsTodayCount)
        // console.log('458 veh_grp_ary',veh_grp_ary)
        let xover = 0;

        let left = veh_grp_ary.allactivevehs.count - enddateIsTodayCount;
        let right = (maxactiveallowed + veh_grp_ary.dayusemultivehs.count + xover);
         console.log('484 left',left,'right',right)


        if (left > right) {
           console.log('fail 5');
          robj = { oktoadd: false, rpflag: irpflag, currentVehicle: theCurrentVehicle, msgType: 2 };  // maxallowed reached
          return robj;
        }

    // }
      robj = { oktoadd: true, rpflag: 0, currentVehicle: theCurrentVehicle, msgType: 0 };
      return robj;
    }
    
/********************************************************* */
/* OWNER VEHICLES  is_vehicle_active && !dates_span_today   */
/********************************************************* */

    if (is_vehicle_active && !dates_span_today) {
       if (is_day_use_vehicle) {
       // console.log('we need to figure this out');
         if (formvehicle.startdate !== formvehicle.enddate  && theCurrentVehicle.multiday === 0) {
          robj = { oktoadd: false, rpflag: irpflag, currentVehicle: theCurrentVehicle, msgType: 10 };  // daypass start and enddate
          return robj;
        }
       }
      robj = { oktoadd: true, rpflag: irpflag, currentVehicle: theCurrentVehicle, msgType: 0 };
      return robj;
    }

/********************************************************* */
/* OWNER VEHICLES  !is_vehicle_active && dates_span_today   */
/********************************************************* */
    if (!is_vehicle_active && dates_span_today) {
      if (is_day_use_vehicle) {
         if (formvehicle.startdate !== formvehicle.enddate  && theCurrentVehicle.multiday === 0) {
          robj = { oktoadd: false, rpflag: irpflag, currentVehicle: theCurrentVehicle, msgType: 10 };  //day pass start and enddate
          return robj;
        }
        robj = { oktoadd: true, rpflag: irpflag, currentVehicle: theCurrentVehicle, msgType: 0 };
        if (veh_grp_ary.dayusemultivehs.count >= maxdayuse) {
          robj = { oktoadd: false, rpflag: irpflag, currentVehicle: theCurrentVehicle, msgType: 3 };  //. max day use reached
          return robj;
        }
        return robj;
      }
    //  console.log('WE ARE HERE EXISTING VEHICLE')
     // console.log('(!is_vehicle_active && dates_span_today  AVEH GRP ARY',veh_grp_ary,'maxactiveallowed',maxactiveallowed);

      if (theCurrentVehicle.carownertype === 'tenant') {
        maxactiveallowed = unit.parking_allowed_tenant;
      }


        if (veh_grp_ary.tenantvehs.count > 0  && theCurrentVehicle.carownertype !== 'tenant') {
          console.log('fail 10')
           robj = { oktoadd: false, rpflag: irpflag, currentVehicle: theCurrentVehicle, msgType: 8 };  // tenant in unit
           return robj;
        }
        
         if (veh_grp_ary.ownervehs.count > 0  && theCurrentVehicle.carownertype === 'tenant') {
         // console.log('formsdate',formsdate)
         // console.log('maxenddateofgroup',maxenddateofgroup)

           if (formsdate === maxenddateofgroup) {
             robj = { oktoadd: true, rpflag: irpflag, currentVehicle: theCurrentVehicle, msgType: 0 }; // allow overlap
           } else {
            console.log('fail 100')
           robj = { oktoadd: false, rpflag: irpflag, currentVehicle: theCurrentVehicle, msgType: 11 };  // owner in unit
          }
           return robj;
        }

      
       // if (veh_grp_ary.rentervehs.count - enddateIsTodayCount - enddateIsTodayCountOwner > (0 + overlapbump)) {
       // weeds out any renters in there
        if (veh_grp_ary.rentervehs.count - enddateIsTodayCount  > (0)) {

          console.log('fail 11')
          robj = { oktoadd: false, rpflag: irpflag, currentVehicle: theCurrentVehicle, msgType: 6 };  // renter in unit
           if (formedate <= minstartdaterenters) {  // allow overlap
             robj = { oktoadd: true, rpflag: irpflag, currentVehicle: theCurrentVehicle, msgType: 0 };
          }
          return robj;
        }

       
    //   console.log('veh_grp_ary.dayusemultivehs.count',veh_grp_ary.dayusemultivehs.count)

    //  const overlap = overlapbump > enddateIsTodayCount ? overlapbump : enddateIsTodayCount
     //  console.log('505 maxactiveallowed', maxactiveallowed)
      // console.log('enddateIsTodayCount', enddateIsTodayCount)
      // console.log('enddateIsTodayCountOwner', enddateIsTodayCountOwner)
      // console.log('allActiveVehiclesCount',  allActiveVehiclesCount )
    //  console.log('overlapbump',  overlapbump )

    let overx = 0;

       if (formsdate < minstartdaterenters && formedate > minstartdaterenters) { // JJVFIX why?
           robj = { oktoadd: false, rpflag: irpflag, currentVehicle: theCurrentVehicle, msgType: 6 };  // renter in unit
          return robj;
         }

       let left = veh_grp_ary.allactivevehs.count - enddateIsTodayCount;
        let right = (maxactiveallowed + veh_grp_ary.dayusemultivehs.count + overx);
         console.log('509 left',left,'right',right)


        if (left >= right) {
           console.log('fail 5');
          robj = { oktoadd: false, rpflag: irpflag, currentVehicle: theCurrentVehicle, msgType: 2 };  // max allowed reached
          return robj;
        }


      else {
        console.log('we have okd the vehicle addition')
        robj = { oktoadd: true, rpflag: irpflag, currentVehicle: theCurrentVehicle, msgType: 0 };
        return robj;
      }   
    }
/*********************************************************   */
/* OWNER VEHICLES  !is_vehicle_active && !dates_span_today   */
/*********************************************************   */
    if (!is_vehicle_active && !dates_span_today) {
       if (is_day_use_vehicle) {
         if (formvehicle.startdate !== formvehicle.enddate  && theCurrentVehicle.multiday === 0) {
          robj = { oktoadd: false, rpflag: irpflag, currentVehicle: theCurrentVehicle, msgType: 10 }; // day pass start and end date
          return robj;
        } 
       }
      //   console.log('THIS IS WHERE')
       //       console.log('(!is_vehicle_active && !dates_span_today  AVEH GRP ARY',veh_grp_ary);

      robj = { oktoadd: true, rpflag: irpflag, currentVehicle: theCurrentVehicle, msgType: 0 };
      return robj;
    }
     /* END **************************** */
  }

  /*********************************************** */
  /* RENTER VEHICLES                               */
  /*********************************************** */

  if (createdfrom === 'rentervehicles') {

   

// JJVFIX should use renter for maxdayuse?  no daypasses are for owners only
  maxactiveallowed = unit.parking_allowed_renter // could be zero for day_use_only units.
  if (unit.day_use_only === 1) {
  //  maxactiveallowed = 1; // JJVFIX unit.daypasses_allowed_owner;  the value won't be used anywhere because dayuseonly_vehicle will trap it
  }
  maxdayuse = unit.daypasses_allowed_owner

  let dayuseonly_vehicle = false;


  if (unit.day_use_only === 1 || formvehicle.carownertype === 'dayuseonly') {
    dayuseonly_vehicle = true;
    // console.log('we have a daypass vehicle')
    // console.log('ov unit.day_use_only',unit.day_use_only)
    // console.log('formvehicle.carownertype',formvehicle.carownertype)
  }

    if (!vehicleId) {
/********************************************************* */
/* RENTER VEHICLES  !dates_span_today                       */
/********************************************************* */
      if (!dates_span_today) {
        robj = { oktoadd: true, rpflag: irpflag, currentVehicle: null, msgType: 0 };
        return robj;
      }

      // this logic was in place when daypasses were created by owner
      // since daypasses are created my()
    //  console.log('dates_span_today',dates_span_today)

/********************************************************* */
/* RENTER VEHICLES  dates_span_today                       */
/********************************************************* */
      if (dates_span_today) {
        console.log('HERE maxactiveallowed dstoday before dayuseonly_vehicle',maxactiveallowed);
        if (dayuseonly_vehicle) {  //means we passed in a dayuseonly form. maxactiveallowed has no meaning here
          //console.log('HERE maxactiveallowed',maxactiveallowed);
          if (veh_grp_ary.dayusemultivehs.count >= maxdayuse) {
            robj = { oktoadd: false, rpflag: irpflag, currentVehicle: null, msgType: 3 };  // day pass limit reached
            return robj;
          } else {
            robj = { oktoadd: true, rpflag: irpflag, currentVehicle: null, msgType: 0 };
            return robj;
          }
        }

      
      //  console.log('RV 596 veh_grp_ary.allactivevehs',veh_grp_ary.allactivevehs.array,'overlapbump',overlapbump,'maxactiveallowed',maxactiveallowed)
        // console.log('veh_grp_ary',veh_grp_ary);
        // console.log('enddateIsTodayCountOwner',enddateIsTodayCountOwner);
        //  console.log('maxactiveallowed',maxactiveallowed);
      //  console.log('enddateIsTodayCount',enddateIsTodayCount);
      //  console.log('veh_grp_ary.ownervehs.count',veh_grp_ary.ownervehs.count);
       // enddateIsTodayCountOwner > 1 ? 1 : 0
      // console.log('731 overlapbump NOT USED',overlapbump);
       let xover = 0;

       if (veh_grp_ary.ownervehs.count - enddateIsTodayCountOwner >  ( xover ) ) {
            console.log('RV fail 102')
             robj = { oktoadd: false, rpflag: irpflag, currentVehicle: null, msgType: 11 };  // owner in unit
             return robj;
          } 
        let left = veh_grp_ary.allactivevehs.count - enddateIsTodayCount - enddateIsTodayCountOwner;  // enddateIsTodayCount is renter value
        let right = (maxactiveallowed + veh_grp_ary.dayusemultivehs.count );
         console.log('710 left',left,'right',right)


        if (left >= right) {
           console.log('fail 101');
          robj = { oktoadd: false, rpflag: irpflag, currentVehicle: null, msgType: 2 };  // max allowed reached
          return robj;
        }

        else {
          //irpflag = 1;
           let freeparkinglimit = unit.renter_free_parking;
          if (veh_grp_ary.rentervehs.count - enddateIsTodayCount >= freeparkinglimit) {
            console.log('RENTER ADDED we would be setting the pay flag to 1')
          //  irpflag = 1; // would be 1 if payment implemeted
          }

          // console.log('')
          // console.log('veh_grp_ary.rentervehs.count', veh_grp_ary.rentervehs.count)
          // console.log('enddateIsTodayCount', enddateIsTodayCount)
          // console.log('freeparkinglimit', freeparkinglimit)
          // console.log('irpflag', irpflag)
           console.log('got to here renter added')
          // console.log('')

          robj = { oktoadd: true, rpflag: irpflag, currentVehicle: null, msgType: 0 };
          return robj;
        }
      }
    }
    // 

    let theCurrentVehicleAry = vehiclearray.filter(v => v._id === vehicleId);
    let theCurrentVehicle = theCurrentVehicleAry[0];
    let is_vehicle_active = theCurrentVehicle.calculatedActiveFlag === true;
    let is_day_use_vehicle = theCurrentVehicle.day_use_only === 1;
    const maxdayusemulti = 2;
    let requirespayment = theCurrentVehicle.requires_payment;

//  console.log('RV theCurrentVehicle',theCurrentVehicle)


/********************************************************* */
/* RENTER VEHICLES  is_vehicle_active && dates_span_today  JJVFIX */
/********************************************************* */
    if (is_vehicle_active && dates_span_today) {
      let overx = 0;

       if (veh_grp_ary.ownervehs.count - enddateIsTodayCountOwner >  ( overx ) ) {
            console.log('RV fail 672')
             robj = { oktoadd: false, rpflag: irpflag, currentVehicle: null, msgType: 11 };  // owner in unit
             return robj;
          } 

    // console.log('day use only vacasa room')
      robj = { oktoadd: true, rpflag: 0, currentVehicle: theCurrentVehicle, msgType: 0 };
      return robj;
    }
/********************************************************* */
/* RENTER VEHICLES  is_vehicle_active && !dates_span_today */
/********************************************************* */
    if (is_vehicle_active && !dates_span_today) {
      robj = { oktoadd: true, rpflag: irpflag, currentVehicle: theCurrentVehicle, msgType: 0 };
      return robj;
    }
/********************************************************* */
/* RENTER VEHICLES  !is_vehicle_active && dates_span_today */
/********************************************************* */
    if (!is_vehicle_active && dates_span_today) {
     // console.log('we are here at present')
     //     console.log('this is where we are overlapbump dates_span_today existing vehicle',overlapbump)

     if (dayuseonly_vehicle) {
        let daypassesallowed = Number(unit.daypasses_allowed_owner);
      if (veh_grp_ary.dayusemultivehs.count >= daypassesallowed) {
       robj = { oktoadd: false, rpflag: irpflag, currentVehicle: theCurrentVehicle, msgType: 3 };  // day pass limit reached
          console.log('fail rv 2')
       return robj;
    }

     }

      let alltypesary = ['owner', 'family', 'friend', 'friend/family', 'tenant'];

      if (alltypesary.includes(theCurrentVehicle.carownertype)) {
        if (veh_grp_ary.tenantvehs.count > 0) {
          robj = { oktoadd: false, rpflag: irpflag, currentVehicle: theCurrentVehicle, msgType: 8 };  // tenant in unit
          console.log('fail rv 1')
          return robj;
        }
      }
      
// console.log('allActiveVehiclesCount',allActiveVehiclesCount)
// console.log('maxactiveallowed',maxactiveallowed)
// console.log('veh_grp_ary.dayusemultivehs.count',veh_grp_ary.dayusemultivehs.count)

      if (allActiveVehiclesCount >= maxactiveallowed + veh_grp_ary.dayusemultivehs.count) {
        robj = { oktoadd: false, rpflag: irpflag, currentVehicle: theCurrentVehicle, msgType: 22 };  // max allowed reached
        console.log('fail rv 3')

        return robj;
      }
      else {
        robj = { oktoadd: true, rpflag: irpflag, currentVehicle: theCurrentVehicle, msgType: 0 };
        return robj;
      }

    }
/*********************************************************** */
/* RENTER VEHICLES  !is_vehicle_active && !dates_span_today  */
/*********************************************************** */
    if (!is_vehicle_active && !dates_span_today) {
      robj = { oktoadd: true, rpflag: irpflag, currentVehicle: theCurrentVehicle, msgType: 0 };
      return robj;
    }


}
} // end of okToAddUnitVehicle


export const getVehicleTypeGroups = (vehicles, log = false) => {
  const ownerTypes = ['owner', 'friend', 'family', 'friend/family'];
  const todayStr = formatLocalDate(new Date());

  // ownervehs will include active daypass or multi vehicles
  //const allActiveVehicles = vehiclearray.filter(v => v.calculatedActiveFlag === true);
  const groups = [
    { name: 'rentervehs', matches: v => v.carownertype === 'renter' && v.calculatedActiveFlag === true },
  //  { name: 'nonownervehs', matches: v => v.carownertype !== 'renter' &&  v.carownertype !== 'dayuseonly'  && v.calculatedActiveFlag === true },
    { name: 'nontenantvehs', matches: v => v.carownertype !== 'renter' &&  v.carownertype !== 'tenant'  &&  v.carownertype !== 'dayuseonly' && v.calculatedActiveFlag === true },
    { name: 'nonownervehsany', matches: v => v.carownertype !== 'renter' &&  v.carownertype !== 'dayuseonly'},
    { name: 'ownervehs', matches: v => ownerTypes.includes(v.carownertype) && v.calculatedActiveFlag === true },
    { name: 'dayusevehs', matches: v => v.carownertype === 'dayuseonly' && v.calculatedActiveFlag === true },
    { name: 'dayusevehsany', matches: v => v.carownertype === 'dayuseonly' },
    { name: 'multidayvehs', matches: v => v.carownertype === 'multiday' && v.calculatedActiveFlag === true },
    { name: 'multidayvehsany', matches: v => v.carownertype === 'multiday' },
    { name: 'dayusemultivehs', matches: v => (v.carownertype === 'dayuseonly' || v.carownertype === 'multiday') && v.calculatedActiveFlag === true },
    { name: 'dayusemultivehsany', matches: v => v.carownertype === 'dayuseonly' || v.carownertype === 'multiday' },
    { name: 'allactivevehs', matches: v => v.calculatedActiveFlag === true },
    { name: 'tenantvehsany', matches: v => v.carownertype === 'tenant' },
    { name: 'tenantvehs', matches: v => v.carownertype === 'tenant' && v.calculatedActiveFlag === true },

    { name: 'otherexpiredvehs', matches: v => v.createdbytype === 'other' && ['dayuseonly', 'renter'].includes(v.carownertype) && v.enddate && v.enddate < todayStr }
  ];

  const groupArray = Object.fromEntries(groups.map(({ name, matches }) => {
    const array = vehicles.filter(matches);
    return [name, { count: array.length, array }];
  }));

  if (log) console.log('Vehicle type groups from function getVehicleTypeGroups:', groupArray);

  return groupArray;
}





export const getMaxEnddateOfVehicles = (vehicles) => {
  return vehicles.reduce((maxEnddate, vehicle) => {
    return vehicle.enddate && (!maxEnddate || vehicle.enddate > maxEnddate)
      ? vehicle.enddate
      : maxEnddate;
  },  null); //null
}

export const getMinStartdateOfVehicles = (vehicles) => {
  return vehicles.reduce((minStartdate, vehicle) => {
    return vehicle.startdate && (!minStartdate || vehicle.startdate < minStartdate)
      ? vehicle.startdate
      : minStartdate;
  }, null);
}

//  const todayUTC = new Date(); // "2025-12-03"
//   const todayStr = formatLocalDate(todayUTC);

export const anyDaypassVehicleCount = (vehicles) => {
  let cnt = 0;
  vehicles.forEach((el) => {
    if (el.day_use_only === 1) {
      cnt += 1
    }
  });
  return cnt;
}


export const daypassVehicleCount = (vehicles) => {
  //console.log('CALLING DAYPASSVEHICLECOUNT')
  const todayUTC = new Date(); // "2025-12-03"
  const todayStr = formatLocalDate(todayUTC);
  let cnt = 0;
  vehicles.forEach((el) => {
    //  console.log('daypassVehicleCount dates',el.startdate,el.enddate,todayStr, getVehicleActiveStatusBoolean2(el.startdate, el.enddate));
    if (el.day_use_only === 1) {
      if (getVehicleActiveStatusBoolean2(el.startdate, el.enddate)) {
        cnt += 1
      }
    }
  });
  return cnt;
}

export const handicappedVehicleCount = (vehicles) => {
  // console.log('CALLING handicappedVehicleCount',vehicles)
  const todayUTC = new Date(); // "2025-12-03"
  const todayStr = formatLocalDate(todayUTC);
  let cnt = 0;
  vehicles.forEach((el) => {
    // console.log('handicapped',el.handicapped);
    if (el.handicapped === 1) {
      cnt += 1
    }
  });
  return cnt;
}

 // form valication

  //  export const getCreateValidationMessage = () => {
  
  //     let unitParkingLimit = Number(unit.parking_allowed_unit);
  //     let freepassesallowed = Number(unit.daypasses_allowed_owner);
  //     const veh_grp_ary = getVehicleTypeGroups(vehicles);
  //     console.log('veh_grp',veh_grp_ary);
  //      console.log('unitParkingLimit',unitParkingLimit);
  //       console.log('freepassesallowed',freepassesallowed);
  
  //     if (pincodeAction === 'dayuseonly') {
  //       if (veh_grp_ary.dayusemultivehs.count > 0) {
  //         console.log('BAILED ON veh_grp_ary.dayusemultivehs.count > 0')
  //         return (<>You are not allowed to have <br />more daypassed<br />than allowed: {freepassesallowed}<br /><br />
  //           Call Admin to get an<br />increase in day passes. </>);
  //       }
  //       return null;
  //     }
  
  //     if (veh_grp_ary.rentervehs.count >= unitParkingLimit) {
  //       console.log('BAILED ON (veh_grp_ary.rentervehs.count >=  unitParkingLimit')
  //       return (<>You are not allowed to have <br />more active vehicles than<br /> the parking allowance: {unitParkingLimit}.
  //       </>);
  //     }
  //     if (veh_grp_ary.allactivevehs.count >= unitParkingLimit) {
  //       console.log('BAILED ON veh_grp_ary.allactivevehs.count >=  unitParkingLimit ')
  //       return (<>You are not allowed to have <br />more active vehicles than<br /> your parking allowance: {unitParkingLimit}.
  //         <br />There may be an owner in the unit. </>);
  //     }
  //     if (veh_grp_ary.ownervehs.count > 0) {
  //       console.log('BAILED ON (veh_grp_ary.ownervehs.count > 0')
  //       return (<> There may be an owner in the unit.<br /><br />
  //         CALL THE OWNER OR ADMIN</>);
  //     }
  //     if (veh_grp_ary.dayusemultivehs.count > 0) {
  //       console.log('BAILED ON veh_grp_ary.dayusemultivehs.count > 0)')
  //       return (<> There may be cleaning <br />people in the unit.<br /><br />
  //         You are not allowed to have <br />more day passes than {freepassesallowed}.
  //       </>);
  //     }
  //     if (allActiveCount >= (unitParkingLimit + containsDaypassCount)) {
  //       console.log('BAILED ON allActiveCount >= (unitParkingLimit + containsDaypassCount')
  //       return (<>You are not allowed to have <br />more active vehicles than<br />
  //         your parking allowance: {unitParkingLimit}. <br /><br />
  //         CALL THE OWNER OR ADMIN</>);
  //     }
  //     return null;
  //   };
  
  //  export const showFailureMessage = () => {
  
  //      const messagetoshow = getCreateValidationMessage();
  //     if (messagetoshow !== null) {
  //       setModal({
  //         isOpen: true,
  //         type: "alert",
  //         title: "Validation Error",
  //         message: messagetoshow,
  //         //  message: `Free parking limit reached. Maximum renter free parking spots allowed: ${renterFreeParking}`,
  //         confirmText: "OK",
  //         // cancelText: "Cancel",
  //         onConfirm: () => {
  //           setModal(prev => ({ ...prev, isOpen: false }));
  //         },
  //       });
  //       return null;
  //     }
  
  //   }
  // end form valication




