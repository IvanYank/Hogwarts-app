import { useEffect, useState } from 'react';
import { PieChart, Pie, Cell, Tooltip, Legend } from "recharts";

import './App.css';

type dataType = {
  name: string,
  value: number,
}

function App() {
  const [data, setData] = useState<dataType[]>([
    { name: "Гриффиндор", value: 0 },
    { name: "Слизерин", value: 0 },
    { name: "Пуфендуй", value: 0 },
    { name: "Когтевран", value: 0 },
  ]);

  const [minDate, setMinDate] = useState<string | undefined>();
  const [maxDate, setMaxDate] = useState<string | undefined>();
  const [error, setError] = useState<unknown>(null);

  const creatGraph = () => {
    let gryff = 0;
    let slyth = 0;
    let huff = 0;
    let raven = 0;

    const ctrl = new AbortController();
    const load = async () => {
      try {
        const res = await fetch("https://hp-api.onrender.com/api/characters", { signal: ctrl.signal });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const json: any[] = await res.json();

        json.forEach((item) => {
          let date: Date | null = null;
          if (item.dateOfBirth) {
            const [day, month, year] = item.dateOfBirth.split("-").map(Number);
            date = new Date(year, month - 1, day);
          }

          if (
            (minDate === undefined && maxDate === undefined) ||
            (minDate !== undefined && maxDate === undefined && date && date >= new Date(minDate!)) ||
            (minDate === undefined && maxDate !== undefined && date && date <= new Date(maxDate!)) ||
            (date && date >= new Date(minDate!) && date <= new Date(maxDate!))
          ) {
            switch (item.house) {
              case "Gryffindor": gryff++; break;
              case "Slytherin": slyth++; break;
              case "Hufflepuff": huff++; break;
              case "Ravenclaw": raven++; break;
            }
          }
        })

        setData(
          [
            { name: "Гриффиндор", value: gryff },
            { name: "Слизерин", value: slyth },
            { name: "Пуфендуй", value: huff },
            { name: "Когтевран", value: raven },
          ]
        );
      } catch (e) {
        if ((e as any).name !== "AbortError") setError(e);
      }
    };

    load()
  }

  const COLORS = ["#ff7f7f", "#82ca9d", "#ffc658", "#8884d8"];

  return (
    <div className="App">
      <div className="wrapper">
        <h1>Количество участников по факультетам</h1>
        <PieChart width={400} height={300} className='pie'>
          <Pie
            data={data}
            dataKey="value"
            nameKey="name"
            cx="50%"
            cy="50%"
            outerRadius={100}
            label
          >
            {data.map((entry, index) => (
              <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
            ))}
          </Pie>
          <Tooltip />
          <Legend />
        </PieChart>
        <div className='control-panel'>
          <div className='control-blocks'>
            <div className='control-block'>
              <label htmlFor="date-from">От</label>
              <input id="date-from" type="date" onChange={(e) => { setMinDate(e.target.value) }} />
            </div>
            <div className='control-block'>
              <label htmlFor="date-for">До</label>
              <input id='date-for' type="date" onChange={(e) => { setMaxDate(e.target.value) }} />
            </div>
          </div>
          <button className='control-button' onClick={creatGraph}>Применить</button>
        </div>
      </div>
    </div>
  );
}

export default App;
