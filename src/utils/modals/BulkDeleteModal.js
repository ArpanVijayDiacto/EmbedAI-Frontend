import React, { useState } from "react";
import { useEffect } from "react";
import { Button, Modal } from "react-bootstrap";
import Select from "react-select";
import makeAnimated from "react-select/animated";
import "../react-select/Select.css";
import "./BulkDeleteModal.css";

const BulkDeleteModal = ({
  type,
  itemsToDelete,
  modalId,
  modalTitle,
  fetchAccounts,
  show,
  onHide,
  handleDelete,
}) => {
  const animatedComponents = makeAnimated();
  const [selectedColumns, setSelectedColumns] = useState([]);
  const [columnOptions, setColumnOptions] = useState(null);
  const [error, setError] = useState(null);

  const drawerSelectStyle = {
    control: (provided, state) => ({
      ...provided,
      minHeight: "10px",
    }),
  };

  useEffect(() => {
    if (itemsToDelete) {
      // console.log("itemsToDelete", itemsToDelete);
      if (type == "Users") {
        const userOnlyOptions = itemsToDelete.filter((i) => i.key === 2);
        // console.log("userOnlyOptions", userOnlyOptions);
        setColumnOptions(userOnlyOptions);
      } else {
        setColumnOptions(itemsToDelete);
      }
    } else {
      const err = {};
      err.itemsToDelete = "Users not found";
      setError(err);
    }
  }, [itemsToDelete]);

  const generateColumnOptions = (labelKey, valueKey, columnList) => {
    const formattedOptions = columnList.map((item) => ({
      value: item[valueKey],
      label: `${item["first_name"]} ${item["last_name"]}`,
    }));
    // console.log(formattedOptions);
    setColumnOptions(formattedOptions);
  };

  const handleItemSelect = (selectedOption) => {
    // Handle multi-select option change
    // console.log(selectedOption);
    setSelectedColumns(selectedOption);
  };

  const handleItemRemove = (itemToRemove) => {
    // Handle removing an item from the selected list
    const updatedItems = selectedColumns.filter(
      (item) => item.value !== itemToRemove.value
    );
    setSelectedColumns(updatedItems);

    // Add the removed item back to the available options
    // setColumnOptions([...columnOptions, itemToRemove]);
  };

  return (
    <>
      <Modal size="md" show={modalId === show} onHide={onHide} centered>
        <Modal.Header closeButton>
          <Modal.Title>{modalTitle}</Modal.Title>
        </Modal.Header>
        <Modal.Body className="bulk-modal" style={{ height: "300px" }}>
          <Select
            closeMenuOnSelect={false}
            isMulti
            components={animatedComponents}
            styles={drawerSelectStyle}
            options={columnOptions}
            value={selectedColumns}
            placeholder={`Search ${type}`}
            classNamePrefix="select"
            className="bulk-multi-select w-100 mb-3"
            onChange={handleItemSelect}
          />
          <div className="col-12">
            <label htmlFor="" className="mb-2">
              {type} to Delete{" "}
              <span class="badge bg-light text-dark">
                {selectedColumns.length} {type} selected
              </span>
            </label>
            <div className="remove-column-list">
              {selectedColumns.length > 0 &&
                selectedColumns.map((column, index) => (
                  <span class="badge remove-column-badge me-1 mb-2">
                    <small className="me-1">{column.label}</small>
                    <button
                      className=""
                      onClick={() => handleItemRemove(column)}
                    >
                      <i className="fa-solid fa-xmark"></i>
                    </button>
                  </span>
                ))}
            </div>
          </div>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={onHide}>
            Close
          </Button>
          <Button
            variant="danger"
            onClick={() => handleDelete(selectedColumns)}
          >
            Delete
          </Button>
        </Modal.Footer>
      </Modal>
    </>
  );
};

export default BulkDeleteModal;
