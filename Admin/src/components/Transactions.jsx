import React, { useContext } from "react";
import { Navigate } from "react-router-dom";
import { Context } from "../main";

const Transactions = () => {
  const { isAuthenticated } = useContext(Context);

  if (!isAuthenticated) {
    return <Navigate to="/login" />;
  }

  return (
    <div className="flex flex-col gap-5 mx-4 md:mx-20 bg-gray-100 p-4 md:p-10 h-screen rounded-lg">
      <div className="flex flex-col md:flex-row gap-5 h-auto min-h-[35vh]">
        <div className="flex flex-1 items-center bg-blue-200 rounded-lg p-5">
          <div className="flex-2 ml-4 md:ml-0">
            <div className="flex items-center font-bold cursor-pointer text-2xl md:text-3xl mb-3">
              <p className="mr-2">Transactions</p>
              <p className="text-pink-500">Management</p>
            </div>
            <p className="text-sm md:text-base">
              Here you can manage all transactions related to the hospital.
            </p>
          </div>
        </div>
        <div className="flex-1 bg-blue-500 text-white flex flex-col justify-center items-center rounded-lg p-5">
          <p className="text-xl md:text-2xl font-semibold">Total Transactions</p>
          <h1 className="text-2xl md:text-3xl font-bold tracking-wider">0</h1>
        </div>
      </div>
      <div className="bg-white rounded-lg p-5 md:p-10 h-auto md:h-[65vh] overflow-y-auto">
        <h4 className="text-xl md:text-2xl text-center cursor-pointer font-semibold mb-5 text-gray-800">
          Transaction History
        </h4>
        <table className="min-w-full mx-auto bg-white shadow-md rounded-lg">
          <thead className="bg-gray-800 text-white">
            <tr>
              <th className="py-3 px-4 text-left">Transaction ID</th>
              <th className="py-3 px-4 text-left">Date</th>
              <th className="py-3 px-4 text-left">Amount</th>
              <th className="py-3 px-4 text-left">Status</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td colSpan="4" className="py-8 text-center text-gray-500">
                No transactions found
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default Transactions;
