// This controller is used to safely delete a resume from the database for the currently logged-in user.
//  First, the Resume model is imported so the application can access and modify resume data in the database.
//  The controller gets the authenticated user's ID from req.user.id and gets the resume ID from the URL parameters.
//  It then uses findOneAndDelete with both the resume ID and user ID to find and delete the resume, which ensures that a user can only delete their own resume.
//  If no matching resume is found, the API returns a 404 response with a "Resume not found" message.
//  If the resume is successfully deleted, it returns a success response informing the frontend that the resume was deleted successfully.
//  If any error occurs during the deletion process, the catch block logs the error and returns a 500 server error response.
//  The main purpose of this API is to allow authenticated users to permanently remove their own resumes from the application while preventing them from deleting another user's resume.



import { Resume } from "../../module/resumeallmodule/resumeModel.js"

export const deleteResume = async (req, res) => {
  try {
    const userId = req.user.id
    const { id } = req.params

    const resume = await Resume.findOneAndDelete({
      _id: id,
      userId
    })

    if (!resume) {
      return res.status(404).json({
        message: "Resume not found"
      })
    }

    res.json({
      success: true,
      message: "Resume deleted successfully"
    })

  } catch (error) {
    console.error(error)
    res.status(500).json({
      message: "Error deleting resume"
    })
  }
}