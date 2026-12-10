import "../App.css";
import { useFieldArray, useForm } from "react-hook-form";

function FormFill() {
  const { control, register, watch } = useForm({
    defaultValues: {
      version: [{ name: "", code: "", calibration: [{ value: "" }] }],
    },
  });
  const { fields, append, remove } = useFieldArray({
    control,
    name: "version",
  });

  const versionData = watch("version");
  const handleReplace = () => {
    append({ name: "", code: "", calibration: [{ value: "" }] });
  };
  console.log(fields);
  return (
    <div className="text-white bgimg ">
      <div className="flex flex-col items-start w-fit mx-auto backdrop-blur-xs p-2 bg-white/10">
        <h3>Version</h3>
        {fields.map((field, index) => (
          <div key={field.id} className="flex-col">
            <label htmlFor={`name-${index}`}>Name{index + 1}</label>
            <div className="flex items-center gap-2">
              <input
                type="text"
                id={`name-${index}`}
                className="border "
                {...register(`version.${index}.name`)}
              />
              <label htmlFor={`code-${index}`}>Code{index + 1}</label>
              <input
                type="text"
                id={`code-${index}`}
                className="border "
                {...register(`version.${index}.code`)}
              />

              {fields.length !== 1 && (
                <button
                  type="button"
                  onClick={() => {
                    if (fields.length === 1) return;
                    remove(index);
                  }}
                  className="px-2 py-1 leading-none bg-red-500"
                >
                  -
                </button>
              )}
              {fields.length - 1 === index && (
                <button
                  type="button"
                  className="px-2 py-1 leading-none bg-blue-500"
                  onClick={handleReplace}
                >
                  +
                </button>
              )}
            </div>
            <div>
              <CalibrationInput
                register={register}
                control={control}
                index={index}
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default FormFill;

function CalibrationInput({ register, index, control }) {
  const { fields, append, remove } = useFieldArray({
    control,
    name: `version.${index}.calibration`,
  });
  console.log(`field for index ${index}`, fields);

  // if (fields.length === 0) {
  //   return <p>no calibration found</p>;
  // }

  console.log("Current Path:", `version.${index}.calibration`);

  return (
    <div className="flex flex-col gap-1 mt-2">
      {/* <input type="text"  className="outline "/> */}
      {fields.map((f, i) => (
        <div key={f.id} className="flex gap-2 items-center">
          <label>Cal {i + 1}</label>
          <input
            type="text"
            className="border"
            {...register(`version.${index}.calibration.${i}.value`)}
          />

          {/* Remove Button */}
          <button
            type="button"
            className="px-2 bg-red-500"
            onClick={() => remove(i)}
            disabled={fields.length === 1}
          >
            -
          </button>

          {/* Add Button */}
          <button
            type="button"
            className="px-2 bg-green-500"
            onClick={() => append({ value: "" })}
          >
            +
          </button>
        </div>
      ))}
    </div>
  );
}
