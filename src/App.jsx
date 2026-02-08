import { useState } from "react";

export default function App() {
  const [postcode, setPostcode] = useState("");
  const [uprn, setUprn] = useState("");
  const [addressList, setAddressList] = useState([]);
  const [collections, setCollections] = useState([]);
  const [loading, setLoading] = useState(false);

  const searchPostcode = async () => {
    if (!postcode) return;

    try {
      setLoading(true);

      const res = await fetch(
        "https://iweb.itouchvision.com/portal/itouchvision/kmbd_demo/address",
        {
          method: "POST",
          headers: {
            P_GUID: "FF93E12280E5471FE053A000A8C08BEB",
            P_POSTCODE: postcode,
          },
        },
      );

      const data = await res.json();

      console.log("Address API:", data);

      setAddressList(data.ADDRESS || []);
      setCollections([]);
      setUprn("");
    } catch (error) {
      console.error("Address API error", error);
    } finally {
      setLoading(false);
    }
  };

  const fetchCollections = async (uprnValue) => {
    if (!uprnValue) return;

    try {
      const res = await fetch(
        "https://iweb.itouchvision.com/portal/itouchvision/kmbd_demo/collectionDay",
        {
          method: "POST",
          headers: {
            P_GUID: "FF93E12280E5471FE053A000A8C08BEB",
            P_UPRN: uprnValue,
            P_CLIENT_ID: "130",
            P_COUNCIL_ID: "260",
          },
        },
      );

      const data = await res.json();

      console.log("Collection API:", data);

      setCollections(data.collectionDay || []);
    } catch (error) {
      console.error("Collection API error", error);
    }
  };
  const clearAddressAndStartAgain = () => {
    setPostcode("");
    setUprn("");
    setAddressList([]);
    setCollections([]);
  };

  return (
    <div className="min-h-screen bg-linear-to-br from-slate-100 to-slate-200 flex items-center justify-center p-6">
      <div className="w-full max-w-xl bg-white rounded-2xl shadow-lg p-6 space-y-6">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-slate-800">
            Find out your waste collection day
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Check when your waste will be collected.
          </p>
        </div>

        <div>
          <label className="text-sm font-medium text-slate-700">
            Enter a postcode
          </label>

          <div className="flex gap-2 mt-1">
            <input
              disabled={loading}
              value={postcode}
              onChange={(e) => setPostcode(e.target.value)}
              placeholder="e.g. N21 3PY"
              className="w-full border rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />

            <button
              onClick={searchPostcode}
              disabled={loading}
              className={`px-5 py-2 rounded-lg font-medium text-white bg-blue-600 cursor-pointer`}
            >
              {loading ? "Searching..." : "Search"}
            </button>
          </div>

          {loading && (
            <p className="text-sm text-blue-600 mt-2">Loading addresses...</p>
          )}
        </div>

        <div>
          <label className="text-sm font-medium text-slate-700">
            Select an address
          </label>

          <select
            value={uprn}
            onChange={(e) => {
              setUprn(e.target.value);
              fetchCollections(e.target.value);
            }}
            className="w-full mt-1 border rounded-lg px-3 py-2 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="">Select address</option>

            {addressList.map((a, index) => (
              <option key={index} value={a.UPRN}>
                {a.FULL_ADDRESS}
              </option>
            ))}
          </select>
          {addressList.length > 0 && (
            <button
              type="button"
              onClick={clearAddressAndStartAgain}
              className="mt-2 text-sm text-blue-600 cursor-pointer"
            >
              Clear address and start again
            </button>
          )}
        </div>

        {uprn && (
          <div>
            <h3 className="text-sm font-semibold text-slate-700 mb-3">
              Your Next Collections
            </h3>

            {collections.length === 0 && (
              <p className="text-sm text-gray-500">
                No collection information available for this address.
              </p>
            )}

            <div className="grid grid-cols-2 gap-3">
              {collections.map((item, index) => (
                <div
                  key={index}
                  className="rounded-lg p-4 text-white font-medium"
                  style={{ backgroundColor: item.binColor }}
                >
                  <p className="text-xs capitalize">{item.binType}</p>

                  <p className="text-lg mt-4">{item.collectionDay}</p>

                  <p className="text-xs mt-4 opacity-90 ">
                    followed by {item.followingDay}
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
