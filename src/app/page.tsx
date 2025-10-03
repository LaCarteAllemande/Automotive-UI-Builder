import Image from "next/image";
import { orbitron } from "./fonts";
import GridContainer from "./components/GridContainer";
const rows = 3;
const cols = 7;
export default function Home() {
  return (
    <div className="flex items-center justify-items-center h-screen">
      <main className="h-screen w-full  ">
        <div className="h-full flex items-center justify-center max-w-[1920px] max-h-[720px] bg-green-400">
          <div
            className="grid  gap-[30px]  h-full w-full p-[45px] bg-black"
            style={{
              gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))`,
              gridTemplateRows: `repeat(${rows}, minmax(0, 1fr))`,
            }}
          >
            {Array.from({ length: rows * cols }).map((_, index) => (
              <GridContainer key={index}></GridContainer>
            ))}
          </div>
        </div>
        <div className="border-solid border-t-1 border-white space-y-8 ">
              <h1 className={`text-xl text-center pt-4 ${orbitron.className} font`}>Available Components</h1>
              <div className="flex justify-around ">
                <div className="bg-white text-black p-8 ">
                  Component 1
                </div>
                <div className="bg-white text-black p-8 ">
                  Component 2
                </div>
                <div className="bg-white text-black p-8 ">
                  Component 3
                </div>
                <div className="bg-white text-black p-8 ">
                  Component 4
                </div>
              </div>
        </div>
      </main>

    </div>
    //   <div className="min-h-screen flex items-center justify-items-center">
    //   <div
    //     className="grid gap-4"
    //     style={{
    //       gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))`,
    //       gridTemplateRows: `repeat(${rows}, minmax(0, 1fr))`,
    //     }}
    //   >
    //     {Array.from({ length: rows * cols }).map((_, index) => (
    //       <GridContainer key={index}>Item {index + 1}</GridContainer>
    //     ))}
    //   </div>
    // </div>



  );
}
