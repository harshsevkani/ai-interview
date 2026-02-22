"use client"
import { useState } from 'react'
import React from 'react'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { chatSession } from '@/utils/GeminiAIModal';
import { LoaderCircle } from 'lucide-react';
import { MockInterview } from '@/utils/schema';
import { v4 as uuidv4 } from 'uuid';
import { db } from "@/utils/db";
import { useUser } from "@clerk/nextjs";
import moment from "moment";


function AddNewInterview() {
  const [openDailog,setOpenDailog] = useState(false);
  
  const [jobPosition,setJobPosition] = useState();
  const [jobDesc,setJobDesc] = useState();
  const [jobExperience,setJobExperience] = useState();
  const [loading,setLoading] = useState(false);
  const [jsonResponce,setJsonResponce] = useState([]);
  const {user} = useUser();


  const onSubmit=async(e)=>{
    setLoading(true);
    e.preventDefault()
    console.log(jobPosition,jobDesc,jobExperience);
    
    const InputPrompt = "Job position: "+jobPosition+", Job Description: "+jobDesc+", Years of Experience: "+jobExperience+", Depends on Job Postion and Years of Experience give us "+process.env.NEXT_PUBLIC_INTERVIEW_QUESTION_COUNT+" interview question along with answer in JSON ";

    const result = await chatSession.sendMessage(InputPrompt);

    const MockJsonResp = (result.response.text()).replace('```json','').replace('```','');

    console.log(JSON.parse(MockJsonResp));
    setJsonResponce(MockJsonResp);


    if(MockJsonResp)
      {
        const resp=await db.insert(MockInterview)
        .values({
          mockId:uuidv4(),
          jsonMockResp:MockJsonResp,
          jobPosition:jobPosition,
          jobDesc:jobDesc,
          jobExperience:jobExperience,
          createdBy:user?.primaryEmailAddress?.emailAddress,
          createdAt:moment().format('DD-MM-YYYY')

      }).returning({mockId:MockInterview.mockId});

        console.log("Inserted ID:",resp)
      }
    else{
      console.log("ERROR");
    }
      setLoading(false);
    } 
 
  
  return (
    <div>
      <div className='p-10 border rounded-lg bg-secondary hover:scale-105 hover:shadow-md cursor-pointer transition-all'
      onClick={()=>setOpenDailog(true)}
      >

        <h2 className=' text-lg text-center'>+ Add New </h2>

      </div>
     <Dialog open={openDailog} onOpenChange={setOpenDailog}>
      
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle className="text-2xl">Tell us more about your Job Interviewing</DialogTitle>
          <DialogDescription >
            <form onSubmit={onSubmit}>
            <div>
              <h2>Add Detail about your job position/role, space Description and year of expreience</h2>

              <div className='mt-7 my-3'>
                <label>Job Role/Job Position</label>
                <Input placeholder='Ex. Full Stack Devloper' required
                  onChange={(event)=>setJobPosition(event.target.value)}
                />
              </div>
              <div className='mt-7 my-3'>
                <label>Job Description/ Tech Stack(In short)</label>
                <Textarea placeholder='Ex. React,Angular,Node.js,MySQL'required
                  onChange={(event)=>setJobDesc(event.target.value)}
                />
              </div>
              <div className='my-3'>
                <label>Years of Expreience</label>
                <Input placeholder='Ex. 5' type="number" max="100" required
                  onChange={(event)=>setJobExperience(event.target.value)}
                />
              </div>
            </div>
            <div className='flex gap-5 justify-end' >
              <Button type="button" variant="ghost" onClick={()=>setOpenDailog(false)}>Cancel</Button>
              <Button type="submit" disabled={loading}>
                {loading?
                <>
                <LoaderCircle className='animate-spin'/>'Generating from AI'
                </>:'Start Interview'  
              }
              </Button>
            </div>
            </form>
          </DialogDescription>
        </DialogHeader>
      </DialogContent>
    </Dialog>
    </div>
  )
}

export default AddNewInterview
