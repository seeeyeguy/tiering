import React, { useState } from "react";
import moment from "moment";
import { Helmet } from "react-helmet";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faLongArrowAltRight } from "@fortawesome/free-solid-svg-icons";

import DayPickerInput from "react-day-picker/DayPickerInput";
import "react-day-picker/lib/style.css";

import { formatDate, parseDate } from "react-day-picker/moment";

/**
 * This component largely lifted from React-Day-Picker example provided
 * here: https://react-day-picker.js.org/examples/input-from-to
 */

const DateRangePicker = ({
  startDate,
  setStartDate,
  endDate,
  setEndDate,
  earliestDate = "",
  latestDate = "",
}) => {
  const modifiers = { start: startDate, end: endDate };

  return (
    <>
      <label className="label">Select Date Range</label>
      <div className="InputFromTo">
        <DayPickerInput
          value={startDate}
          className="input"
          placeholder="From"
          format="LL"
          formatDate={formatDate}
          parseDate={parseDate}
          dayPickerProps={{
            selectedDays: [startDate, { from: startDate, to: endDate }],
            disabledDays: {
              after: endDate,
              before: earliestDate,
            },
            toMonth: endDate,
            modifiers,
            numberOfMonths: 2,
            onDayClick: () => endDate.getInput().focus(),
          }}
          onDayChange={newStart => {
            setStartDate(newStart);
          }}
        />{" "}
        <FontAwesomeIcon icon={faLongArrowAltRight} />{" "}
        <span className="InputFromTo-to">
          <DayPickerInput
            ref={el => (endDate = el)}
            value={endDate}
            placeholder="To"
            format="LL"
            formatDate={formatDate}
            parseDate={parseDate}
            dayPickerProps={{
              selectedDays: [startDate, { from: startDate, to: endDate }],
              disabledDays: {
                before: startDate,
                after: latestDate,
              },
              modifiers,
              month: startDate,
              fromMonth: startDate,
              numberOfMonths: 2,
            }}
            onDayChange={newEnd => {
              setEndDate(newEnd);
            }}
          />
        </span>
        <Helmet>
          <style>{`
  input {
    background-color: #fff;
    border-color: #e9e9e9;
    border-radius: 0;
    color: #222;
    font-size: 1.15rem;
    line-height: 1.5;
    border: 1px solid #e9e9e9;
    padding: calc(.375em - 1px) calc(.625em - 1px);

  }

  .InputFromTo .DayPicker-Day--selected:not(.DayPicker-Day--start):not(.DayPicker-Day--end):not(.DayPicker-Day--outside) {
    background-color: var(--color-data-blue-lighter) !important;
    color: var(--color-stealth) !important;
  }
  .InputFromTo .DayPicker-Day {
    border-radius: 0 !important;
  }
  .InputFromTo .DayPicker-Day--start {
    border-top-left-radius: 50% !important;
    border-bottom-left-radius: 50% !important;
    background-color: var(--color-vibrant-red) !important;
  }
  .InputFromTo .DayPicker-Day--end {
    border-top-right-radius: 50% !important;
    border-bottom-right-radius: 50% !important;
    background-color: var(--color-vibrant-red) !important;
  }
  .InputFromTo .DayPickerInput-Overlay {
    width: 550px;
  }
  .InputFromTo-to .DayPickerInput-Overlay {
    margin-left: -198px;
  }
`}</style>
        </Helmet>
      </div>
    </>
  );
};

export default DateRangePicker;
