import React, { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import axios from "../../services/api";
import DashboardNavbar from "../../components/DashboardNavbar";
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
  const [loadError, setLoadError] = useState("");
  const [selectedUnitIds, setSelectedUnitIds] = useState(() => new Set());
  const [previewUnits, setPreviewUnits] = useState(null);
  const [previewMessage, setPreviewMessage] = useState("");

  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;

    axios.get(`/units/${encodeURIComponent(hoaId)}/admin/pincodes`, { signal })
      .then(({ data }) => {
        if (signal.aborted) return;
        if (!Array.isArray(data)) throw new Error("Invalid unit PIN response");
        setUnits(data);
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
  }, [hoaId]);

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

  const currentUnits = previewUnits ?? units;
  const allUnitsSelected = selectedUnitIds.size === units.length;
  const handleSelectAllChange = (event) => {
    setSelectedUnitIds(new Set(event.target.checked ? units.map(({ _id }) => _id) : []));
  };

  const handleRandomizePincodes = (column) => {
    const replacementsByRow = currentUnits.map((unit) => (
      selectedUnitIds.has(unit._id) ? getConfiguredPincodes(unit[column]).length : 0
    ));
    const totalReplacements = replacementsByRow.reduce((total, count) => total + count, 0);
    if (!totalReplacements) {
      setPreviewMessage("No PINs are set in that column for the selected units.");
      return;
    }

    const reservedPincodes = new Set([...units, ...currentUnits].flatMap((unit) => [
      ...getConfiguredPincodes(unit.renterPincodes),
      ...getConfiguredPincodes(unit.dayUsePincodes)
    ]));
    const availablePincodes = Array.from({ length: 10000 }, (_, value) => String(value).padStart(4, "0"))
      .filter((pin) => !reservedPincodes.has(pin));

    if (availablePincodes.length < totalReplacements) {
      setPreviewMessage("There are not enough unused four-digit PINs for the selected units.");
      return;
    }

    setPreviewUnits(currentUnits.map((unit, index) => {
      const count = replacementsByRow[index];
      if (!count) return unit;
      return {
        ...unit,
        [column]: Array.from({ length: count }, () => takeRandomPincode(availablePincodes))
      };
    }));
    const label = column === "renterPincodes" ? "renter" : "day pass";
    setPreviewMessage(`Randomized ${totalReplacements} ${label} PIN${totalReplacements === 1 ? "" : "s"}.`);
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
                  ref={(input) => {
                    if (input) input.indeterminate = selectedUnitIds.size > 0 && !allUnitsSelected;
                  }}
                  onChange={handleSelectAllChange}
                />
              </th>
              <th scope="col">Unit Number</th>
              <th scope="col">Renter PIN</th>
              <th scope="col">Day Pass PIN</th>
              <th scope="col">Primary User</th>
              <th scope="col">Phone</th>
            </tr>
          </thead>
          <tbody>
            {currentUnits.map(({ _id, unitnumber, renterPincodes, dayUsePincodes, primaryUser }) => (
              <tr key={_id}>
                <td>
                  <input
                    type="checkbox"
                    aria-label={`Select unit ${unitnumber}`}
                    checked={selectedUnitIds.has(_id)}
                    onChange={(event) => handleSelectionChange(_id, event.target.checked)}
                  />
                </td>
                <th scope="row">{unitnumber}</th>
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
          <button type="button" className="btn btn-primary" disabled={!selectedUnitIds.size} onClick={() => handleRandomizePincodes("renterPincodes")}>
            Randomize Renter PINs
          </button>
          <button type="button" className="btn btn-primary" disabled={!selectedUnitIds.size} onClick={() => handleRandomizePincodes("dayUsePincodes")}>
            Randomize Day Pass PINs
          </button>
          <button type="button" className="btn" disabled>Save Changes</button>
        </div>
        <p role="status">Preview only. Saving is disabled. {previewMessage}</p>
      </footer>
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
