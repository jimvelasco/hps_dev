import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import axios from "../../services/api";
import { useHoa } from "../../context/HoaContext";
import { useLoggedInUser } from "../../hooks/useLoggedInUser";
import DashboardNavbar from "../../components/DashboardNavbar";
import ModalAlert from "../../components/ModalAlert";
import { getAWSResource } from "../../utils/awsHelper";
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faArrowUp } from '@fortawesome/free-solid-svg-icons';

export default function HPSViolationReport() {
  const { hoaId } = useParams();
  const navigate = useNavigate();
  const { hoa, loading: hoaLoading } = useHoa();
  const { user: loggedInUser, loading: userLoading } = useLoggedInUser();
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(false);
  const [hasSubmitted, setHasSubmitted] = useState(false);
  const [error, setError] = useState(null);
  
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");

   const [sortColumn, setSortColumn] = useState("date");
  const [sortDirection, setSortDirection] = useState("asc");

  const [selectedIds, setSelectedIds] = useState(() => new Set());
  const [pendingDeleteIds, setPendingDeleteIds] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [deleteFeedback, setDeleteFeedback] = useState(null);
  const canDelete = loggedInUser?.role === "admin" && loggedInUser.hoaid === hoaId;
  const deleteControlsLocked = isDeleting || pendingDeleteIds !== null;
  const pendingDeleteCount = pendingDeleteIds?.length ?? 0;

  const formatLocalDate = (date) => `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;

  useEffect(() => {
    const sdate = new Date();
    sdate.setDate(sdate.getDate() - 30);
    const edate = new Date();
    edate.setDate(edate.getDate() + 0);
    setStartDate(formatLocalDate(sdate));
    setEndDate(formatLocalDate(edate));
    setRecords([]);
    setSelectedIds(new Set());
    setPendingDeleteIds(null);
    setDeleteFeedback(null);
    setHasSubmitted(false);
    setError(null);
  }, [hoaId]);

  const fetchRecords = async () => {
    setSelectedIds(new Set());
    setDeleteFeedback(null);
    if (startDate && endDate && startDate > endDate) {
      setError("Start Date must be on or before End Date.");
      setHasSubmitted(false);
      return;
    }

    setLoading(true);
    setError(null);
    setHasSubmitted(true);
    try {
      const response = await axios.get(`/vehicles/adminviolations/${hoaId}`, {
        params: { startDate: startDate || undefined, endDate: endDate || undefined }
      });
      const sortedRecords = [...response.data].sort((a, b) =>
        (a.startdate ?? "").localeCompare(b.startdate ?? "")
      );
      setRecords(sortedRecords);
    } catch (err) {
      setError(err.response?.data?.message || err.message || "Failed to fetch records");
      setRecords([]);
    } finally {
      setLoading(false);
    }
  };


  const toggleSelection = (id) => {
    setSelectedIds(current => {
      const next = new Set(current);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const handleConfirmDelete = async () => {
    if (!canDelete || isDeleting || !pendingDeleteIds?.length) return;

    const idsToDelete = new Set(pendingDeleteIds);
    setPendingDeleteIds(null);
    setIsDeleting(true);
    setDeleteFeedback(null);

    try {
      const { data: { deletedCount } } = await axios.delete(`/violations/${encodeURIComponent(hoaId)}/bulk`, {
        data: { violationIds: [...idsToDelete] }
      });
      setRecords(current => current.filter(record => !idsToDelete.has(record._id)));
      setSelectedIds(new Set());
      setDeleteFeedback({ message: `Deleted ${deletedCount} violation ${deletedCount === 1 ? "record" : "records"}.` });
    } catch (err) {
      setDeleteFeedback({
        isError: true,
        message: err.response?.data?.message || "Failed to delete the selected violations. Please try again."
      });
    } finally {
      setIsDeleting(false);
    }
  };

  const calculateDays = (start, end) => {
    if (!start || !end) return "N/A";
    const startDate = new Date(start);
    const endDate = new Date(end);
    const diffTime = endDate - startDate;
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays >= 0 ? diffDays : "N/A";
  };

  const handleBackClick = () => {
    navigate(`/${hoaId}/reports`);
  };

  const navButtons = [
    {
      label: "Back",
      onClick: handleBackClick,
      which: "goback"
    }
  ];

  let backgroundImage = '';
  if (hoa) {
    backgroundImage = getAWSResource(hoa, 'BI');
  }

  // const filteredRecords = records.filter(record => {
  //   const matchesOwnerType = ownerTypeFilter === "all" || record.carownertype === ownerTypeFilter;
  //   const matchesUnit = !unitFilter || record.unitnumber === unitFilter;
  //   const matchesStartDate = !startDate || (record.startdate && record.startdate >= startDate);
  //   const matchesEndDate = !endDate || (record.enddate && record.enddate <= endDate);
  //   return matchesOwnerType && matchesUnit && matchesStartDate && matchesEndDate;
  // });

  //  const filteredRecords = records.filter(record => {
  //   const matchesOwnerType = ownerTypeFilter === "all" || record.carownertype === ownerTypeFilter;
  //   const matchesUnit = !unitFilter || record.unitnumber === unitFilter;

  //   return matchesOwnerType && matchesUnit ;
  // });

    const filteredRecords = [...records]
   
     {/* 
  "violation_plate": "AAA",
  "violation_state": "CO",
  "violation_make": "Chevy",
  "violation_model": "Blazer",
  "violation_location": "upper log",
  "violation_description": "now is the time",
  "violation_type": "No Parking Zone",
  "violation_reporter": "JJV",
  "violation_date": "2026-12-13",
  "violation_time": "21:13", */}

  // <div className="standard-table-cell" > {record.violation_date}&nbsp;{record.violation_time}</div>
  // <div className="standard-table-cell" >{record.violation_plate}&nbsp;{record.violation_state}</div>
  // <div className="standard-table-cell" >{record.violation_make}&nbsp;{record.violation_model}</div>
  // <div className="standard-table-cell" >{record.violation_type}</div>
  // <div className="standard-table-cell" >{record.violation_location}</div>
  // <div className="standard-table-cell" >{record.violation_description}</div>
  // <div className="standard-table-cell" >{record.violation_reporter}</div>

  const handleDownloadCsv = () => {
    const escapeCsvValue = (value) => {
      const text = String(value ?? "");
      const safeText = /^\s*[=+\-@]/.test(text) ? `'${text}` : text;
      return `"${safeText.replace(/"/g, '""')}"`;
    };
    const rows = [
      ["Date", "Plate", "Make", "Type", "Location", "Description", "Reporter"],
      ...filteredRecords.map(record => [
        `${record.violation_date} ${record.violation_time}` ,
        `${record.violation_plate} ${record.violation_state}` ,
        `${record.violation_make} ${record.violation_model}` ,
        record.violation_type,
        record.violation_location,
        record.violation_description,
        record.violation_reporter
      ])
    ];
    const csv = rows.map(row => row.map(escapeCsvValue).join(",")).join("\r\n");
    const url = URL.createObjectURL(new Blob(["\uFEFF", csv], { type: "text/csv;charset=utf-8" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = `hps-violation-report-${hoaId}.csv`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  const uniqueUnits = [...new Set(records.map(r => r.unitnumber))].sort((a, b) => 
    a.localeCompare(b, undefined, { numeric: true, sensitivity: 'base' })
  );

  if (hoaLoading || userLoading) {
    return <div style={{ padding: "20px" }}>Loading...</div>;
  }

    const handleSort = (column) => {
    let newDirection = "asc";
    if (sortColumn === column && sortDirection === "asc") {
      newDirection = "desc";
    }
    setSortColumn(column);
    setSortDirection(newDirection);
    const sorted = [...filteredRecords].sort((a, b) => {
      let valueA, valueB;
      if (column === "plate") {
        valueA = (a.violation_plate || "").toLowerCase();
        valueB = (b.violation_plate || "").toLowerCase();
      } else if (column === "date") {
        valueA = (a.violation_date || "").toLowerCase();
        valueB = (b.violation_date || "").toLowerCase();
      }  else if (column === "type") {
        valueA = (a.violation_type || "").toLowerCase();
        valueB = (b.violation_type || "").toLowerCase();
      }  else if (column === "reporter") {
        valueA = (a.violation_reporter || "").toLowerCase();
        valueB = (b.violation_reporter || "").toLowerCase();
      } 
      if (newDirection === "asc") {
        return String(valueA).localeCompare(String(valueB));
      } else {
        return String(valueB).localeCompare(String(valueA));
      }
    });
    setRecords(sorted);
  };

  return (
    <div style={{
      minHeight: "100vh",
      backgroundColor: "#f5f5f5",
      backgroundImage: `url('${backgroundImage}')`,
      backgroundSize: "cover",
      backgroundPosition: "center",
      backgroundAttachment: "fixed"
    }}>
      <DashboardNavbar title="Violation Report" title2={hoa && hoa.name} buttons={navButtons} />

      <div className="page-content">
        <div className="standardtitlebar800">
          <h1 style={{ fontSize: "24px" }}>Violation Report</h1>
        </div>

        <div style={{
          marginTop: "20px",
          padding: "20px",
          backgroundColor: "white",
          borderRadius: "8px",
          boxShadow: "0 2px 8px rgba(0, 0, 0, 0.1)"
        }}>
          <div className="generic-grid-three ">
           
            <div>
              <b>Start Date</b>
            </div>
            <div>
              <b>End Date</b>
            </div>
            <div>
             &nbsp;
            </div>
            {/* <div>
             &nbsp;
            </div> */}
          </div>
           <div className="generic-grid-three ">
           
            
            <div>
              <input
                  type="date"
                  value={startDate}
                  onChange={(e) => {
                    setStartDate(e.target.value);
                    setHasSubmitted(false);
                    setError(null);
                    setDeleteFeedback(null);
                  }}
                  disabled={loading || deleteControlsLocked}
                  className="standardinput"
                  style={{
                    padding: "8px",
                    borderRadius: "4px",
                    border: "1px solid #ccc"
                  }}
                />
            </div>
             <div>
              <input
                  type="date"
                  value={endDate}
                  onChange={(e) => {
                    setEndDate(e.target.value);
                    setHasSubmitted(false);
                    setError(null);
                    setDeleteFeedback(null);
                  }}
                  disabled={loading || deleteControlsLocked}
                  className="standardinput"
                  style={{
                    padding: "8px",
                    borderRadius: "4px",
                    border: "1px solid #ccc"
                  }}
                />
            </div>


            <div>
               <button
                  type="button"
                  onClick={fetchRecords}
                  disabled={loading || deleteControlsLocked}
                  className="btns btn-primary"
                >
                  Submit
                </button>
            </div>
           
          </div>

           {deleteFeedback && (
             <p
               className={deleteFeedback.isError ? "displayerror" : undefined}
               role={deleteFeedback.isError ? "alert" : "status"}
             >
               {deleteFeedback.message}
             </p>
           )}

           {loading ? (
                      <p>Loading records...</p>
                    ) : error ? (
                      <p style={{ color: "red" }}>Error: {error}</p>
                    ) : !hasSubmitted ? (
                      <p>Select a date range and submit to load records.</p>
                    ) : filteredRecords.length === 0 ? (
                      <p>No records found.</p>
                    ) : (
                      <div style={{ overflowX: "auto", maxWidth: "100%" }}>
                        <div style={{marginTop:"20px"}}>Count: {filteredRecords.length}</div>
                        <div className="hps-violation-report-actions">
                          <button type="button" className="btns btn-primary" onClick={handleDownloadCsv} disabled={deleteControlsLocked}>
                            Download CSV
                          </button>
                          {canDelete && (
                            <button
                              type="button"
                              className="btns btn-danger"
                              disabled={selectedIds.size === 0 || deleteControlsLocked}
                              onClick={() => setPendingDeleteIds([...selectedIds])}
                            >
                              {isDeleting ? "Deleting..." : "Delete"}
                            </button>
                          )}
                        </div>
                      <div className={`hps-violation-report-grid${canDelete ? " hps-violation-report-grid-selectable" : ""}`}>
                        {canDelete && <div className="standard-table-header">Select</div>}

 
                         {/* <div className="standard-table-header">Date</div> */}

                          <div className="standard-table-header" style={{
                          textDecoration: "underline",
                          cursor: "pointer"
                        }} onClick={() => handleSort("date")}>
                          Date
                          {sortColumn === "date" && (
                            <FontAwesomeIcon
                              icon={faArrowUp}
                              style={{ transform: sortDirection === "desc" ? "rotate(180deg)" : "none" }}
                            />
                          )}
                        </div>


                         {/* <div className="standard-table-header">Plate</div> */}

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
                          <div className="standard-table-header">Make Model</div>
                         {/* <div className="standard-table-header">Type</div> */}

                          <div className="standard-table-header" style={{
                          textDecoration: "underline",
                          cursor: "pointer"
                        }} onClick={() => handleSort("type")}>
                          Type
                          {sortColumn === "type" && (
                            <FontAwesomeIcon
                              icon={faArrowUp}
                              style={{ transform: sortDirection === "desc" ? "rotate(180deg)" : "none" }}
                            />
                          )}
                        </div>
                        
                          <div className="standard-table-header">Location</div>
                           <div className="standard-table-header">Description</div>
                         {/* <div className="standard-table-header">Reporter</div> */}
                          <div className="standard-table-header" style={{
                          textDecoration: "underline",
                          cursor: "pointer"
                        }} onClick={() => handleSort("reporter")}>
                          Reporter
                          {sortColumn === "reporter" && (
                            <FontAwesomeIcon
                              icon={faArrowUp}
                              style={{ transform: sortDirection === "desc" ? "rotate(180deg)" : "none" }}
                            />
                          )}
                        </div>

                        
          
                         {filteredRecords.map((record, index) => {
                           
          
                           return (
                             <React.Fragment key={record._id || index}>
                               {canDelete && (
                                 <div className="standard-table-cell">
                                   <input
                                     type="checkbox"
                                     aria-label={`Select violation for ${record.violation_plate} on ${record.violation_date} at ${record.violation_time}`}
                                     checked={selectedIds.has(record._id)}
                                     disabled={deleteControlsLocked || !record._id}
                                     onChange={() => toggleSelection(record._id)}
                                   />
                                 </div>
                               )}
                               <div className="standard-table-cell" > {record.violation_date}&nbsp;{record.violation_time}</div>
                               <div className="standard-table-cell" >{record.violation_plate}&nbsp;{record.violation_state}</div>
                               <div className="standard-table-cell" >{record.violation_make}&nbsp;{record.violation_model}</div>
                               <div className="standard-table-cell" >{record.violation_type}</div>
                               <div className="standard-table-cell" >{record.violation_location}</div>
                               <div className="standard-table-cell" >{record.violation_description}</div>
                               <div className="standard-table-cell" >{record.violation_reporter}</div>
                             </React.Fragment>
                           );
                         })}
                      </div>
          
                      </div>
                       
                    )}

        </div>
      </div>

      <ModalAlert
        isOpen={canDelete && pendingDeleteCount > 0}
        type="delete"
        title="Delete Selected Violations?"
        message={`You are about to permanently delete ${pendingDeleteCount} violation ${pendingDeleteCount === 1 ? "record" : "records"}. This cannot be undone.`}
        confirmText="Delete"
        onConfirm={handleConfirmDelete}
        onCancel={() => setPendingDeleteIds(null)}
      />
    </div>
  )
}