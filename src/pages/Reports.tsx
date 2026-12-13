
import { useEffect, useRef, useState } from "react";
import Layout from "@/components/Layout";
import DashboardHeader from "@/components/DashboardHeader";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { FileText, FilePlus, Download, Calendar, BarChart2, Search, Check, X } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import { datasets, getDatasetContent, getSentimentBreakdown } from "@/data/mockData";
import { downloadData, type ExportFormat } from "@/lib/dataExport";

// Report templates and types
interface ReportTemplate {
  id: string;
  name: string;
  description: string;
  type: "sentiment" | "product" | "trend" | "comparison";
  createdAt: string;
}

interface SavedReport {
  id: string;
  name: string;
  templateId: string;
  templateName: string;
  createdAt: string;
  lastRun: string;
  metrics?: string[];
}

const metricOptions = [
  { id: "sentiment", label: "Sentiment Distribution" },
  { id: "trends", label: "Trend Analysis" },
  { id: "keywords", label: "Keyword Analysis" },
  { id: "topProducts", label: "Top Products" },
];

// Mock data for report templates
const reportTemplates: ReportTemplate[] = [
  {
    id: "template-1",
    name: "Sentiment Overview",
    description: "Comprehensive analysis of sentiment across all products",
    type: "sentiment",
    createdAt: "2023-06-15",
  },
  {
    id: "template-2",
    name: "Product Performance",
    description: "Detailed insights into individual product feedback",
    type: "product", 
    createdAt: "2023-07-02",
  },
  {
    id: "template-3",
    name: "Trend Analysis",
    description: "Monthly trend report with key insights",
    type: "trend",
    createdAt: "2023-08-17",
  },
  {
    id: "template-4",
    name: "Comparative Analysis",
    description: "Compare sentiment across different product categories",
    type: "comparison",
    createdAt: "2023-09-05",
  },
];

// Mock data for saved reports
const savedReports: SavedReport[] = [
  {
    id: "report-1",
    name: "Q3 2023 Sentiment Report",
    templateId: "template-1",
    templateName: "Sentiment Overview",
    createdAt: "2023-10-01",
    lastRun: "2023-10-01",
  },
  {
    id: "report-2",
    name: "Summer Collection Analysis",
    templateId: "template-2",
    templateName: "Product Performance",
    createdAt: "2023-09-15",
    lastRun: "2023-09-20",
  },
];

const Reports = () => {
  const [activeTab, setActiveTab] = useState<"templates" | "saved">("templates");
  const [searchQuery, setSearchQuery] = useState("");
  const [savedReportsList, setSavedReportsList] = useState<SavedReport[]>(savedReports);
  const [generatingReport, setGeneratingReport] = useState(false);
  const [reportTemplate, setReportTemplate] = useState<ReportTemplate | null>(null);
  const [viewingReport, setViewingReport] = useState<SavedReport | null>(null);
  const [customReportDialog, setCustomReportDialog] = useState(false);
  const [customReportName, setCustomReportName] = useState("");
  const [customReportType, setCustomReportType] = useState<"sentiment" | "product">("sentiment");
  const [selectedCustomMetrics, setSelectedCustomMetrics] = useState(["sentiment", "trends"]);
  const generationTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const { toast } = useToast();

  const reportPreviewData = (() => {
    const allReviews = datasets.flatMap((dataset) => getDatasetContent(dataset.id).reviews);
    const products = datasets.flatMap((dataset) => {
      const { products: collectionProducts, reviews } = getDatasetContent(dataset.id);
      return collectionProducts.map((product) => {
        const productReviews = reviews.filter((review) => review.productId === product.id);
        const positiveReviews = productReviews.filter((review) => review.sentiment === "positive");
        const rating = productReviews.length
          ? productReviews.reduce((sum, review) => sum + review.rating, 0) / productReviews.length
          : 0;

        return {
          name: product.name,
          category: product.category,
          averageRating: rating.toFixed(1),
          positivePercent: productReviews.length
            ? Math.round((positiveReviews.length / productReviews.length) * 100)
            : 0,
          reviewCount: productReviews.length,
        };
      });
    });

    return {
      totalReviews: allReviews.length,
      sentiment: getSentimentBreakdown(allReviews),
      topProducts: products.sort((a, b) => b.positivePercent - a.positivePercent).slice(0, 3),
    };
  })();
  const sentimentPercent = (count: number) => reportPreviewData.totalReviews
    ? Number(((count / reportPreviewData.totalReviews) * 100).toFixed(1))
    : 0;

  useEffect(() => () => {
    if (generationTimer.current) clearTimeout(generationTimer.current);
  }, []);
  
  // Filter templates or saved reports based on search query
  const filteredTemplates = reportTemplates.filter(
    template => template.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                template.description.toLowerCase().includes(searchQuery.toLowerCase())
  );
  
  const filteredSavedReports = savedReportsList.filter(
    report => report.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
              report.templateName.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleGenerateReport = (template: ReportTemplate) => {
    setReportTemplate(template);
    setGeneratingReport(true);
    
    // Simulate report generation
    toast({
      title: "Generating report",
      description: `Starting generation of ${template.name}`,
    });
    
    // Simulate report generation with a delay
    generationTimer.current = setTimeout(() => {
      setGeneratingReport(false);
      setReportTemplate(null);

      const newReport: SavedReport = {
        id: `report-${Date.now()}`,
        name: `${template.name} - ${new Date().toLocaleDateString()}`,
        templateId: template.id,
        templateName: template.name,
        createdAt: new Date().toISOString().split('T')[0],
        lastRun: new Date().toISOString().split('T')[0],
      };

      setSavedReportsList((current) => [newReport, ...current]);
      setActiveTab("saved");
      toast({
        title: "Report generated",
        description: "Added to this session's saved reports.",
      });
      generationTimer.current = null;
    }, 1200);
  };

  const handleCancelGeneration = () => {
    if (generationTimer.current) clearTimeout(generationTimer.current);
    generationTimer.current = null;
    setGeneratingReport(false);
    setReportTemplate(null);
    toast({
      title: "Cancelled",
      description: "Report generation has been cancelled",
      variant: "destructive",
    });
  };

  const handleViewReport = (report: SavedReport) => {
    setViewingReport(report);
    toast({
      title: "Opening report",
      description: `Viewing ${report.name}`,
    });
  };

  const handleDownloadReport = (report: SavedReport, format: ExportFormat) => {
    const rows = datasets.map((dataset) => {
      const { products, reviews } = getDatasetContent(dataset.id);
      const sentiment = getSentimentBreakdown(reviews);
      const total = reviews.length || 1;

      return {
        report: report.name,
        template: report.templateName,
        dataset: dataset.name,
        products: products.length,
        reviews: reviews.length,
        positive: sentiment.positive,
        positivePercent: Number(((sentiment.positive / total) * 100).toFixed(1)),
        neutral: sentiment.neutral,
        neutralPercent: Number(((sentiment.neutral / total) * 100).toFixed(1)),
        negative: sentiment.negative,
        negativePercent: Number(((sentiment.negative / total) * 100).toFixed(1)),
        includedMetrics: report.metrics?.join("; ") ?? "Default report metrics",
      };
    });
    const filePart = report.name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
    const filename = `bluekaktus-${filePart || "report"}.${format}`;
    const content = format === "json"
      ? { report, generatedAt: new Date().toISOString(), dataSource: "simulated sample datasets", datasets: rows }
      : rows;

    downloadData(content, filename, format);
    toast({
      title: `${format.toUpperCase()} report downloaded`,
      description: `${report.name} contains summaries from the simulated sample collections.`,
    });
  };

  const handleCreateCustomReport = () => {
    setCustomReportDialog(true);
  };

  const handleSaveCustomReport = () => {
    const today = new Date().toISOString().split("T")[0];
    const typeLabel = customReportType === "sentiment" ? "Sentiment Analysis" : "Product Performance";
    const newReport: SavedReport = {
      id: `custom-${Date.now()}`,
      name: customReportName.trim(),
      templateId: `custom-${customReportType}`,
      templateName: `Custom · ${typeLabel}`,
      createdAt: today,
      lastRun: today,
      metrics: selectedCustomMetrics.map((metric) => metricOptions.find((option) => option.id === metric)?.label ?? metric),
    };
    setSavedReportsList((current) => [newReport, ...current]);
    setActiveTab("saved");
    setCustomReportDialog(false);
    setCustomReportName("");
    setSelectedCustomMetrics(["sentiment", "trends"]);
    toast({
      title: "Custom report created",
      description: "Added to this session's saved reports.",
    });
  };

  return (
    <Layout>
      <DashboardHeader 
        title="Reports"
        subtitle="Generate custom reports and analytics"
        onRefresh={() => setSearchQuery("")}
      />
      
      <div className="grid gap-6">
        {/* Search and Filter Bar */}
        <Card>
          <CardContent className="p-4">
            <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                <Input
                  placeholder="Search reports..."
                  className="pl-10"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>
              <div className="flex gap-2">
                <Button
                  variant={activeTab === "templates" ? "default" : "outline"} 
                  size="sm"
                  onClick={() => setActiveTab("templates")}
                >
                  Templates
                </Button>
                <Button 
                  variant={activeTab === "saved" ? "default" : "outline"} 
                  size="sm"
                  onClick={() => setActiveTab("saved")}
                >
                  Saved Reports
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Report Templates */}
        {activeTab === "templates" && (
          <Card>
            <CardHeader className="pb-2">
              <CardTitle>Report Templates</CardTitle>
              <CardDescription>Choose a template to generate a new report</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="rounded-md border">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Name</TableHead>
                      <TableHead>Description</TableHead>
                      <TableHead>Type</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredTemplates.length > 0 ? (
                      filteredTemplates.map((template) => (
                        <TableRow key={template.id}>
                          <TableCell className="font-medium">{template.name}</TableCell>
                          <TableCell>{template.description}</TableCell>
                          <TableCell>
                            <div className="flex items-center">
                              {template.type === "sentiment" && (
                                <Badge variant="tag" className="flex items-center gap-1">
                                  <BarChart2 size={14} className="text-blue-500" />
                                  Sentiment
                                </Badge>
                              )}
                              {template.type === "product" && (
                                <Badge variant="tag" className="flex items-center gap-1">
                                  <FileText size={14} className="text-green-500" />
                                  Product
                                </Badge>
                              )}
                              {template.type === "trend" && (
                                <Badge variant="tag" className="flex items-center gap-1">
                                  <Calendar size={14} className="text-amber-500" />
                                  Trend
                                </Badge>
                              )}
                              {template.type === "comparison" && (
                                <Badge variant="tag" className="flex items-center gap-1">
                                  <BarChart2 size={14} className="text-purple-500" />
                                  Comparison
                                </Badge>
                              )}
                            </div>
                          </TableCell>
                          <TableCell className="text-right">
                            <Button 
                              size="sm" 
                              onClick={() => handleGenerateReport(template)}
                            >
                              Generate Report
                            </Button>
                          </TableCell>
                        </TableRow>
                      ))
                    ) : (
                      <TableRow>
                        <TableCell colSpan={4} className="text-center py-10 text-gray-500">
                          No templates found. Try adjusting your search.
                        </TableCell>
                      </TableRow>
                    )}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Saved Reports */}
        {activeTab === "saved" && (
          <Card>
            <CardHeader className="pb-2">
              <CardTitle>Saved Reports</CardTitle>
              <CardDescription>View and download your previously generated reports</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="rounded-md border">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Name</TableHead>
                      <TableHead>Template</TableHead>
                      <TableHead>Generated On</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredSavedReports.length > 0 ? (
                      filteredSavedReports.map((report) => (
                        <TableRow key={report.id}>
                          <TableCell className="font-medium">{report.name}</TableCell>
                          <TableCell>{report.templateName}</TableCell>
                          <TableCell>{report.lastRun}</TableCell>
                          <TableCell className="text-right">
                            <div className="flex justify-end gap-2">
                              <Button 
                                variant="outline" 
                                size="sm"
                                onClick={() => handleViewReport(report)}
                                aria-label={`View ${report.name}`}
                                title="View report"
                              >
                                <FileText size={16} />
                              </Button>
                              <Button 
                                variant="outline" 
                                size="sm"
                                onClick={() => handleDownloadReport(report, "csv")}
                                aria-label={`Download ${report.name} as CSV`}
                                title="Download CSV"
                              >
                                <Download size={16} />
                              </Button>
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() => handleDownloadReport(report, "json")}
                                aria-label={`Download ${report.name} as JSON`}
                                title="Download JSON"
                              >
                                <FileText size={16} />
                              </Button>
                            </div>
                          </TableCell>
                        </TableRow>
                      ))
                    ) : (
                      <TableRow>
                        <TableCell colSpan={4} className="text-center py-10 text-gray-500">
                          No saved reports found. Try adjusting your search or generate a new report.
                        </TableCell>
                      </TableRow>
                    )}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
            <CardFooter>
              <Button variant="outline" className="w-full" onClick={handleCreateCustomReport}>
                <FilePlus size={16} className="mr-2" />
                Create Custom Report
              </Button>
            </CardFooter>
          </Card>
        )}

        {/* Report Preview Dialog */}
        {viewingReport && (
          <Dialog open={!!viewingReport} onOpenChange={() => setViewingReport(null)}>
            <DialogContent className="max-w-4xl">
              <DialogHeader>
                <DialogTitle>{viewingReport.name}</DialogTitle>
                <DialogDescription>
                  Generated on {viewingReport.lastRun} • Template: {viewingReport.templateName}
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-6 py-4">
                {/* Sample report content */}
                <div className="space-y-2">
                  <h3 className="text-lg font-medium">Executive Summary</h3>
                  <p className="text-muted-foreground">
                    This report provides an overview of sentiment analysis across all products,
                    highlighting key trends and areas for improvement.
                  </p>
                </div>
                
                <div className="grid gap-4 md:grid-cols-2">
                  <Card>
                    <CardHeader className="pb-2">
                      <CardTitle className="text-sm">Sentiment Distribution</CardTitle>
                    </CardHeader>
                    <CardContent className="p-6">
                      <div className="space-y-4">
                        <div className="flex h-8 overflow-hidden rounded-full bg-muted" aria-label="Sentiment distribution">
                          <div className="bg-green-500" style={{ width: `${sentimentPercent(reportPreviewData.sentiment.positive)}%` }} />
                          <div className="bg-amber-400" style={{ width: `${sentimentPercent(reportPreviewData.sentiment.neutral)}%` }} />
                          <div className="bg-red-500" style={{ width: `${sentimentPercent(reportPreviewData.sentiment.negative)}%` }} />
                        </div>
                        <div className="grid grid-cols-3 gap-2 text-sm">
                          <div><p className="text-muted-foreground">Positive</p><p className="font-semibold">{sentimentPercent(reportPreviewData.sentiment.positive)}%</p></div>
                          <div><p className="text-muted-foreground">Neutral</p><p className="font-semibold">{sentimentPercent(reportPreviewData.sentiment.neutral)}%</p></div>
                          <div><p className="text-muted-foreground">Negative</p><p className="font-semibold">{sentimentPercent(reportPreviewData.sentiment.negative)}%</p></div>
                        </div>
                        <p className="text-xs text-muted-foreground">Based on {reportPreviewData.totalReviews.toLocaleString()} generated sample reviews.</p>
                      </div>
                    </CardContent>
                  </Card>
                  
                  <Card>
                    <CardHeader className="pb-2">
                      <CardTitle className="text-sm">Key Metrics</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-4">
                        <div>
                          <div className="flex items-center justify-between">
                            <span>Positive Sentiment</span>
                            <span className="font-medium">{sentimentPercent(reportPreviewData.sentiment.positive)}%</span>
                          </div>
                          <div className="mt-1 h-2 w-full bg-gray-200 rounded-full overflow-hidden">
                            <div className="h-full bg-green-500 rounded-full" style={{ width: `${sentimentPercent(reportPreviewData.sentiment.positive)}%` }}></div>
                          </div>
                        </div>
                        
                        <div>
                          <div className="flex items-center justify-between">
                            <span>Neutral Sentiment</span>
                            <span className="font-medium">{sentimentPercent(reportPreviewData.sentiment.neutral)}%</span>
                          </div>
                          <div className="mt-1 h-2 w-full bg-gray-200 rounded-full overflow-hidden">
                            <div className="h-full bg-blue-400 rounded-full" style={{ width: `${sentimentPercent(reportPreviewData.sentiment.neutral)}%` }}></div>
                          </div>
                        </div>
                        
                        <div>
                          <div className="flex items-center justify-between">
                            <span>Negative Sentiment</span>
                            <span className="font-medium">{sentimentPercent(reportPreviewData.sentiment.negative)}%</span>
                          </div>
                          <div className="mt-1 h-2 w-full bg-gray-200 rounded-full overflow-hidden">
                            <div className="h-full bg-red-500 rounded-full" style={{ width: `${sentimentPercent(reportPreviewData.sentiment.negative)}%` }}></div>
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </div>
                
                <div>
                  <h3 className="text-lg font-medium mb-2">Top Products</h3>
                  <div className="rounded-md border">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Product</TableHead>
                          <TableHead>Rating</TableHead>
                          <TableHead>Sentiment</TableHead>
                          <TableHead>Reviews</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {reportPreviewData.topProducts.map((product) => (
                          <TableRow key={`${product.category}-${product.name}`}>
                            <TableCell>{product.name}</TableCell>
                            <TableCell>{product.averageRating}</TableCell>
                            <TableCell>Positive ({product.positivePercent}%)</TableCell>
                            <TableCell>{product.reviewCount}</TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </div>
                </div>
              </div>
              <DialogFooter>
                <Button variant="outline" onClick={() => handleDownloadReport(viewingReport, "csv")}>
                  <Download size={16} className="mr-2" />
                  Download CSV
                </Button>
                <Button onClick={() => handleDownloadReport(viewingReport, "json")}>
                  <FileText size={16} className="mr-2" />
                  Download JSON
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        )}

        {/* Custom Report Dialog */}
        <Dialog open={customReportDialog} onOpenChange={setCustomReportDialog}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Create Custom Report</DialogTitle>
              <DialogDescription>
                Design a custom report by selecting the metrics and visualizations you need.
              </DialogDescription>
            </DialogHeader>
            <div className="py-4 space-y-4">
              <div className="space-y-2">
                <Label htmlFor="custom-report-name">Report Name</Label>
                <Input
                  id="custom-report-name"
                  placeholder="Enter report name"
                  value={customReportName}
                  onChange={(event) => setCustomReportName(event.target.value)}
                />
              </div>
              
              <div className="space-y-2">
                <Label>Report Type</Label>
                <div className="grid grid-cols-2 gap-2">
                  <Button
                    type="button"
                    variant={customReportType === "sentiment" ? "default" : "outline"}
                    className="justify-start"
                    aria-pressed={customReportType === "sentiment"}
                    onClick={() => setCustomReportType("sentiment")}
                  >
                    <BarChart2 className="mr-2 h-4 w-4" />
                    Sentiment Analysis
                  </Button>
                  <Button
                    type="button"
                    variant={customReportType === "product" ? "default" : "outline"}
                    className="justify-start"
                    aria-pressed={customReportType === "product"}
                    onClick={() => setCustomReportType("product")}
                  >
                    <FileText className="mr-2 h-4 w-4" />
                    Product Performance
                  </Button>
                </div>
              </div>
              
              <div className="space-y-2">
                <Label>Included Metrics</Label>
                <div className="grid gap-2">
                  {metricOptions.map((metric) => (
                    <div className="flex items-center space-x-2" key={metric.id}>
                      <input
                        type="checkbox"
                        id={metric.id}
                        className="rounded border-gray-300"
                        checked={selectedCustomMetrics.includes(metric.id)}
                        onChange={(event) => setSelectedCustomMetrics((current) => event.target.checked
                          ? [...current, metric.id]
                          : current.filter((value) => value !== metric.id))}
                      />
                      <Label htmlFor={metric.id}>{metric.label}</Label>
                    </div>
                  ))}
                </div>
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setCustomReportDialog(false)}>Cancel</Button>
                  <Button onClick={handleSaveCustomReport} disabled={!customReportName.trim()}>Create Report</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* Report Builder/Preview */}
        {generatingReport && (
          <Card>
            <CardHeader>
              <CardTitle>Generating Report</CardTitle>
              <CardDescription>Please wait while your {reportTemplate?.name} report is being prepared</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label>Report Title</Label>
                  <Skeleton className="h-10 w-full" />
                </div>
                <div className="space-y-2">
                  <Label>Date Range</Label>
                  <div className="flex gap-4">
                    <Skeleton className="h-10 w-full" />
                    <Skeleton className="h-10 w-full" />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label>Preview</Label>
                  <div className="grid gap-4">
                    <Skeleton className="h-[200px] w-full" />
                    <div className="grid grid-cols-2 gap-4">
                      <Skeleton className="h-[120px]" />
                      <Skeleton className="h-[120px]" />
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
            <CardFooter className="flex justify-end gap-2">
              <Button 
                variant="outline"
                onClick={handleCancelGeneration}
                className="flex items-center gap-1"
              >
                <X size={16} />
                Cancel
              </Button>
              <Button disabled>
                <Check size={16} className="mr-1" />
                Save Report
              </Button>
            </CardFooter>
          </Card>
        )}
      </div>
    </Layout>
  );
};

export default Reports;
