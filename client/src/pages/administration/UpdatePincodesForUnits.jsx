import React, { useEffect, useState } from "react";
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faArrowUp } from '@fortawesome/free-solid-svg-icons';
import { useNavigate, useParams } from "react-router-dom";
import axios from "../../services/api";
import DashboardNavbar from "../../components/DashboardNavbar";
import ModalAlert from "../../components/ModalAlert";
import { useHoa } from "../../context/HoaContext";
import { getAWSResource } from "../../utils/awsHelper";

function getConfiguredPincodes(pincodes) {
  return pincodes?.map((pin) => pin.trim()).filter(Boolean) ?? [];
}

function formatPincodes(pincodes) {
  return getConfiguredPincodes(pincodes).join(", ") || "Not set";
}

function takeRandomPincode(availablePincodes) {
  const sample = new Uint32Array(1);
  const range = 2 ** 32;
  const limit = range - (range % availablePincodes.length);
  do {
    crypto.getRandomValues(sample);
  } while (sample[0] >= limit);

  const index = sample[0] % availablePincodes.length;
  const pin = availablePincodes[index];
  availablePincodes[index] = availablePincodes[availablePincodes.length - 1];
  availablePincodes.pop();
  return pin;
}

function UnitPincodesLedger({ hoaId }) {
  const [units, setUnits] = useState(null);
  const [originalUnits, setOriginalUnits] = useState(null);
  const [loadError, setLoadError] = useState("");
  const [selectedUnitIds, setSelectedUnitIds] = useState(() => new Set());
  const [pinPreviews, setPinPreviews] = useState(() => new Map());
  const [previewMessage, setPreviewMessage] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const [saveError, setSaveError] = useState("");
  const [modal, setModal] = useState({ isOpen: false });
  const [sortColumn, setSortColumn] = useState("");
  const [sortDirection, setSortDirection] = useState("asc");
  const pincodesUrl = `/units/${encodeURIComponent(hoaId)}/admin/pincodes`;
  const [hasPerformedUndo, setHasPerformedUndo] = useState(false);
  const [isUndoPending, setIsUndoPending] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;

    axios.get(pincodesUrl, { signal })
      .then(({ data }) => {
        if (signal.aborted) return;
        if (!Array.isArray(data)) throw new Error("Invalid unit PIN response");
        setUnits(data);
        setOriginalUnits(data)
      })
      .catch((error) => {
        if (signal.aborted) return;

        const status = error.response?.status;
        if (status === 401) {
          setLoadError("Sign in again to view unit PINs.");
        } else if (status === 403) {
          setLoadError("You do not have permission to view unit PINs for this HOA.");
        } else {
          setLoadError("Could not load unit PINs. Please try again later.");
        }
      });

    return () => controller.abort();
  }, [pincodesUrl]);

  const handleSelectionChange = (unitId, checked) => {
    setSelectedUnitIds((current) => {
      const next = new Set(current);
      if (checked) next.add(unitId);
      else next.delete(unitId);
      return next;
    });
  };

  if (loadError) return <p className="editable-table-error" role="alert">{loadError}</p>;
  if (!units) return <p role="status">Loading unit PINs…</p>;
  if (!units.length) return <p role="status">No units found for this HOA.</p>;

  const currentUnits = units.map(unit => pinPreviews.has(unit._id) ? { ...unit, ...pinPreviews.get(unit._id) } : unit);
  const hasSelectedChanges = [...pinPreviews.keys()].some(unitId => selectedUnitIds.has(unitId));
  const actionsDisabled = isSaving || modal.isOpen;
  const editingDisabled = actionsDisabled || isUndoPending;
  const allUnitsSelected = selectedUnitIds.size === units.length;
  const handleSelectAllChange = (event) => {
    setSelectedUnitIds(new Set(event.target.checked ? units.map(({ _id }) => _id) : []));
  };

  const handleRandomizePincodes = (column) => {
    setSaveError("");
    const replacementsByRow = currentUnits.map((unit) => (
      selectedUnitIds.has(unit._id) ? getConfiguredPincodes(unit[column]).length : 0
    ));
    const totalReplacements = replacementsByRow.reduce((total, count) => total + count, 0);
    if (!totalReplacements) {
      setPreviewMessage("No PINs are set in that column for the selected units.");
      return;
    }

    const reservedPincodes = new Set([...originalUnits, ...units, ...currentUnits].flatMap((unit) => [
      ...getConfiguredPincodes(unit.renterPincodes),
      ...getConfiguredPincodes(unit.dayUsePincodes)
    ]));
    const availablePincodes = Array.from({ length: 10000 }, (_, value) => String(value).padStart(4, "0"))
      .filter((pin) => !reservedPincodes.has(pin));

    if (availablePincodes.length < totalReplacements) {
      setPreviewMessage("There are not enough unused four-digit PINs for the selected units.");
      return;
    }

    const nextPreviews = new Map(pinPreviews);
    currentUnits.forEach((unit, index) => {
      const count = replacementsByRow[index];
      if (!count) return;
      nextPreviews.set(unit._id, {
        ...nextPreviews.get(unit._id),
        [column]: Array.from({ length: count }, () => takeRandomPincode(availablePincodes))
      });
    });
    setPinPreviews(nextPreviews);
    const label = column === "renterPincodes" ? "renter" : "day pass";
    setPreviewMessage(`Randomized ${totalReplacements} ${label} PIN${totalReplacements === 1 ? "" : "s"}.`);
  };

  const handleUndoChanges = () => {
    const originalsById = new Map(originalUnits.map(unit => [unit._id, unit]));
    const restoredPreviews = new Map();
    for (const unit of units) {
      const original = originalsById.get(unit._id);
      if (!original) continue;
      const restored = {};
      for (const column of ["renterPincodes", "dayUsePincodes"]) {
        const savedPins = getConfiguredPincodes(unit[column]);
        const originalPins = getConfiguredPincodes(original[column]);
        if (savedPins.length !== originalPins.length || savedPins.some((pin, index) => pin !== originalPins[index])) {
          restored[column] = originalPins;
        }
      }
      if (Object.keys(restored).length) restoredPreviews.set(unit._id, restored);
    }

    setPinPreviews(restoredPreviews);
    setSaveError("");
    if (!restoredPreviews.size) {
      setHasPerformedUndo(false);
      setPreviewMessage("PINs are already at their original values.");
      return;
    }
    setSelectedUnitIds(new Set(restoredPreviews.keys()));
    setIsUndoPending(true);
    setPreviewMessage("Original PINs are ready to restore. Click Save Changes to apply the undo.");
  };

  const handleSaveChanges = () => {
    if (actionsDisabled || !hasSelectedChanges) return;
    const submittedPreviews = new Map([...pinPreviews].filter(([id]) => selectedUnitIds.has(id)));
    const changes = units.filter(unit => submittedPreviews.has(unit._id)).map(unit => ({
      unitId: unit._id,
      ...Object.fromEntries(Object.entries(submittedPreviews.get(unit._id)).map(([column, replacement]) => [
        column, { previous: getConfiguredPincodes(unit[column]), replacement }
      ]))
    }));
    const unitLabel = changes.length === 1 ? "unit" : "units";
    const closeModal = () => setModal(prev => ({ ...prev, isOpen: false }));

    setModal({
      isOpen: true,
      type: "confirm",
      title: "Save PIN Changes",
      message: `Replace the existing PINs with the previewed values for ${changes.length} selected ${unitLabel}?`,
      confirmText: "Yes",
      cancelText: "No",
      onCancel: closeModal,
      onConfirm: () => {
        closeModal();
        return savePinChanges(changes, submittedPreviews);
      }
    });
  };

  const savePinChanges = async (changes, submittedPreviews) => {
    setIsSaving(true);
    setPreviewMessage("");
    setSaveError("");
    let savedUnitIds = [];
    let saveSucceeded = false;

    try {
      const { data } = await axios.patch(pincodesUrl, { changes });
      if (Array.isArray(data?.savedUnitIds)) {
        savedUnitIds = data.savedUnitIds;
        saveSucceeded = true;
      } else {
        setSaveError("Could not confirm which PINs were saved. Reload the page to verify.");
      }
    } catch (error) {
      const { status, data } = error.response ?? {};
      if (Array.isArray(data?.savedUnitIds)) savedUnitIds = data.savedUnitIds;
      setSaveError(status === 401
        ? "Sign in again to save unit PINs."
        : data?.message || "Could not save unit PIN changes. Please try again.");
    } finally {
      setIsSaving(false);
    }

    const saved = new Set(savedUnitIds.filter(id => submittedPreviews.has(id)));
    if (!saved.size) return;
    setUnits(current => current.map(unit => saved.has(unit._id)
      ? { ...unit, ...submittedPreviews.get(unit._id) }
      : unit));
    setPinPreviews(current => {
      const remaining = new Map(current);
      saved.forEach(id => remaining.delete(id));
      return remaining;
    });
    const message = `Saved PIN changes for ${saved.size} unit${saved.size === 1 ? "" : "s"}.`;
    setPreviewMessage(message);
    if (saveSucceeded && saved.size === changes.length) {
      setModal({
        isOpen: true,
        type: "alert",
        title: "Update Successfull.",
        message,
        confirmText: "OK",
        onConfirm: () => {
          setHasPerformedUndo(!isUndoPending);
          setIsUndoPending(false);
          setModal(prev => ({ ...prev, isOpen: false }));
        }
      });
    }
  };

  const handleSort = (column) => {
    let newDirection = "asc";
    if (sortColumn === column && sortDirection === "asc") {
      newDirection = "desc";
    }
    setSortColumn(column);
    setSortDirection(newDirection);
    const sorted = [...units].sort((a, b) => {
      let valueA, valueB;
      if (column === "afr") {
        valueA = a.available_for_rent || "";
        valueB = b.available_for_rent|| "";
      } else if (column === "unitnumber")  {
        valueA = a.unitnumber || "";
        valueB = b.unitnumber|| "";
      }
      if (newDirection === "asc") {
        return String(valueA).localeCompare(String(valueB));
      } else {
        return String(valueB).localeCompare(String(valueA));
      }
    });
    setUnits(sorted);
  };

  return (
    <>
      <div className="editable-table-wrapper" tabIndex={0} role="region" aria-label="Unit PIN ledger">
        <table className="editable-table unit-pincodes-table" aria-label="Unit PINs">
          <thead>
            <tr>
              <th scope="col">
                <input
                  type="checkbox"
                  aria-label="Select all units"
                  checked={allUnitsSelected}
                  disabled={editingDisabled}
                  ref={(input) => {
                    if (input) input.indeterminate = selectedUnitIds.size > 0 && !allUnitsSelected;
                  }}
                  onChange={handleSelectAllChange}
                />
              </th>
              {/* <th scope="col">Unit #</th> */}
               <th scope="col" style={{
                textDecoration: "underline",
                cursor: "pointer"
              }} onClick={() => handleSort("unitnumber")}>
                Unit #
                {sortColumn === "unitnumber" && (
                  <FontAwesomeIcon
                    icon={faArrowUp}
                    style={{ transform: sortDirection === "desc" ? "rotate(180deg)" : "none" }}
                  />
                )}
              </th>


              <th scope="col" style={{
                textDecoration: "underline",
                cursor: "pointer"
              }} onClick={() => handleSort("afr")}>
                AFR
                {sortColumn === "afr" && (
                  <FontAwesomeIcon
                    icon={faArrowUp}
                    style={{ transform: sortDirection === "desc" ? "rotate(180deg)" : "none" }}
                  />
                )}
              </th>
              <th scope="col">Renter PIN</th>
              <th scope="col">Day Pass PIN</th>
              <th scope="col">Primary User</th>
              <th scope="col">Phone</th>
            </tr>
          </thead>
          <tbody>
            {currentUnits.map(({ _id, unitnumber, available_for_rent, renterPincodes, dayUsePincodes, primaryUser }) => (
              <tr key={_id}>
                <td>
                  <input
                    type="checkbox"
                    aria-label={`Select unit ${unitnumber}`}
                    checked={selectedUnitIds.has(_id)}
                    disabled={editingDisabled}
                    onChange={(event) => handleSelectionChange(_id, event.target.checked)}
                  />
                </td>
                <th scope="row">{unitnumber}</th>
                {/* <td>{available_for_rent ?? "Not set"}</td> */}
                <td>{available_for_rent === 1 ? "Yes" : "No"}</td>

                <td>{formatPincodes(renterPincodes)}</td>
                <td>{formatPincodes(dayUsePincodes)}</td>
                <td>{primaryUser?.name || "Not set"}</td>
                <td>{primaryUser?.phone || "Not set"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <footer className="unit-pincodes-actions">
        <div className="editable-table-button-container">
          <button type="button" className="btn btn-primary" disabled={editingDisabled || !selectedUnitIds.size} onClick={() => handleRandomizePincodes("renterPincodes")}>
            Randomize Renter PINs
          </button>
          <button type="button" className="btn btn-primary" disabled={editingDisabled || !selectedUnitIds.size} onClick={() => handleRandomizePincodes("dayUsePincodes")}>
            Randomize Day Pass PINs
          </button>
          <button type="button" className="btn btn-primary" disabled={actionsDisabled || !hasSelectedChanges} onClick={handleSaveChanges}>
            {isSaving ? "Saving…" : "Save Changes"}
          </button>
          <button type="button" className="btn btn-primary" disabled={editingDisabled || !hasPerformedUndo} onClick={handleUndoChanges}>
            Undo
          </button>
        </div>
        <p role="status">{previewMessage || (pinPreviews.size > 0 ? "Only changes for selected units will be saved." : "")}</p>
        {saveError && <p className="editable-table-error" role="alert">{saveError}</p>}
      </footer>
      <ModalAlert {...modal} />
    </>
  );
}

export default function UpdatePincodesForUnits() {
  const { hoaId } = useParams();
  const navigate = useNavigate();
  const { hoa } = useHoa();
  const backgroundImage = hoa ? getAWSResource(hoa, "BI") : "";
  const navButtons = [{ label: "Back", onClick: () => navigate(`/${encodeURIComponent(hoaId)}/admin`), which: "goback" }];

  return (
    <div className="standardlayout parking-types-page unit-pincodes-page">
      {backgroundImage && <img className="parking-types-background" src={backgroundImage} alt="" />}
      <DashboardNavbar title="Update Unit PINs" buttons={navButtons} />
      <main className="page-content unit-pincodes-content">
        <header className="standardtitlebar_blackonwhite">
          <h1>Update Unit PINs</h1>
        </header>
        <UnitPincodesLedger key={hoaId} hoaId={hoaId} />
      </main>
    </div>
  );
}
