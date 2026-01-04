import React, { useEffect, useState } from "react";
import { format } from "date-fns";
import { cn } from "@/lib/utils";
import { Button } from "@/Components/ui/button";
import { Calendar } from "@/Components/ui/calendar";
import {
    Popover,
    PopoverContent,
    PopoverTrigger,
} from "@/Components/ui/popover";
import { CalendarIcon } from "lucide-react"

const DateInput = ({ id, value, onChange, label, minDate }) => {
    const [date, setDate] = useState(value ? new Date(value) : undefined);

    useEffect(() => {
        setDate(value ? new Date(value) : undefined);
    }, [value]);

    const handleDateSelect = (selectedDate) => {
        setDate(selectedDate);
        onChange(selectedDate ? format(selectedDate, "yyyy-MM-dd") : "");
    };

    // Convert minDate to Date object if it exists
    const minDateObj = minDate ? new Date(minDate) : undefined;

    return (
        <div className="w-full md:w-1/4">
            <label
                htmlFor={id}
                className="block text-sm font-medium text-gray-700 mb-2"
            >
                {label}
            </label>
            <Popover>
                <PopoverTrigger asChild>
                    <Button
                        variant={"outline"}
                        className={cn(
                            "w-full justify-start text-left font-normal",
                            !date && "text-muted-foreground"
                        )}
                    >
                        <CalendarIcon className="mr-2 h-4 w-4" />
                        {date ? format(date, "PPP") : <span>Select date</span>}
                    </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="start">
                    <Calendar
                        mode="single"
                        selected={date}
                        onSelect={handleDateSelect}
                        initialFocus
                        fromDate={minDateObj} // Apply minDate here
                    />
                </PopoverContent>
            </Popover>
        </div>
    );
};

export default DateInput;
